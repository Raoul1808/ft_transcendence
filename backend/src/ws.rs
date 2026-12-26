use std::sync::Arc;

use axum::{
    extract::{
        State, WebSocketUpgrade,
        ws::{Message, WebSocket},
    },
    http::StatusCode,
    response::{IntoResponse, Response},
};
use futures_util::{SinkExt, StreamExt};
use serde::Deserialize;
use tokio::sync::broadcast;
use tower_sessions::Session;

use std::collections::HashMap;

use crate::{AppState, RoomMessage, RoomState, api::invite::ROOM_PREFIX, auth, cache, db};

pub async fn websocket_handler(
    ws: WebSocketUpgrade,
    State(state): State<Arc<AppState>>,
    session: Session,
) -> Response {
    let Some(user) = auth::current_user(&session).await else {
        return StatusCode::UNAUTHORIZED.into_response();
    };
    tracing::info!("websocket connection from {}", user.username);
    ws.on_upgrade(move |socket| handle_socket(socket, state, user.id, user.username))
}

#[derive(Deserialize)]
struct Connect {
    channel: String,
}

#[derive(Deserialize)]
#[serde(tag = "type")]
enum ClientText {
    #[serde(rename = "result")]
    GameResult { score: [i32; 2] },
}

enum Join {
    Slot(usize),
    Full,
    Taken,
}

fn join_room(users: &mut HashMap<String, usize>, name: &str) -> Join {
    if users.len() >= 2 {
        return Join::Full;
    }
    if users.contains_key(name) {
        return Join::Taken;
    }
    let slot = (0..2)
        .find(|s| !users.values().any(|used| used == s))
        .expect("fewer than 2 users, one slot is free");
    users.insert(name.to_owned(), slot);
    Join::Slot(slot)
}

enum InviteRole {
    Inviter,
    Invitee { from_id: i64 },
}

async fn invite_role(state: &AppState, user_id: i64, room: &str) -> Option<Option<InviteRole>> {
    let Some(rest) = room.strip_prefix(ROOM_PREFIX) else {
        return Some(None);
    };
    let from_id: i64 = rest.split('-').next()?.parse().ok()?;
    if from_id == user_id {
        return Some(Some(InviteRole::Inviter));
    }
    if cache::invite_matches(&state.redis, from_id, user_id, room).await {
        return Some(Some(InviteRole::Invitee { from_id }));
    }
    None
}

async fn handle_socket(
    socket: WebSocket,
    state: Arc<AppState>,
    user_id: i64,
    session_username: String,
) {
    let (mut sender, mut receiver) = socket.split();
    let mut username = String::new();
    let mut channel = String::new();
    let mut tx = None;
    let mut slot: usize = 0;
    let mut ready = false;
    let mut invite_role_taken: Option<InviteRole> = None;

    while let Some(Ok(msg)) = receiver.next().await {
        if let Message::Text(name) = msg {
            let connect: Connect = match serde_json::from_str(&name) {
                Ok(connect) => connect,
                Err(err) => {
                    tracing::error!("websocket identification failed: {name} {err}");
                    let _ = sender
                        .send(Message::from(
                            r#"{"type":"error","reason":"bad_identification"}"#,
                        ))
                        .await;
                    return;
                }
            };

            let Some(role) = invite_role(&state, user_id, &connect.channel).await else {
                let _ = sender
                    .send(Message::from(r#"{"type":"error","reason":"not_invited"}"#))
                    .await;
                return;
            };
            invite_role_taken = role;

            let mut full = false;
            {
                let mut rooms = state.rooms.lock().unwrap();
                channel = connect.channel.clone();

                let room = rooms.entry(connect.channel).or_insert_with(RoomState::new);
                tx = Some(room.tx.clone());

                let mut users = room.users.lock().unwrap();
                match join_room(&mut users, &session_username) {
                    Join::Slot(s) => {
                        username = session_username.clone();
                        slot = s;
                        ready = users.len() == 2;
                    }
                    Join::Full => full = true,
                    Join::Taken => {}
                }
            }

            if full {
                let _ = sender
                    .send(Message::from(r#"{"type":"error","reason":"lobby_full"}"#))
                    .await;
                return;
            }

            if tx.is_some() && !username.is_empty() {
                break;
            } else {
                let _ = sender
                    .send(Message::from(
                        r#"{"type":"error","reason":"username_taken"}"#,
                    ))
                    .await;
                return;
            }
        }
    }

    let Some(tx) = tx else {
        return;
    };
    let mut rx = tx.subscribe();

    if let Some(InviteRole::Invitee { from_id }) = invite_role_taken {
        cache::delete_invite(&state.redis, from_id, user_id).await;
    }

    let _ = sender
        .send(Message::from(format!(
            r#"{{"type":"joined","slot":{slot}}}"#
        )))
        .await;
    if ready {
        let _ = tx.send((None, Message::from(r#"{"type":"ready"}"#)));
    }

    tracing::info!("user {username} has arrived (slot {slot})");

    let mut recv_messages = {
        let username = username.clone();
        tokio::spawn(async move {
            tracing::info!("trying message recv");
            while let Ok((from, msg)) = rx.recv().await {
                if from == Some(slot) {
                    continue;
                }
                tracing::debug!("user {username} received a message");
                if let Err(e) = sender.send(msg).await {
                    tracing::error!("error sending message: {e}");
                    break;
                }
            }
            tracing::info!("out of recv");
        })
    };

    let mut send_messages = {
        let tx = tx.clone();
        let state = state.clone();
        let channel = channel.clone();
        let username = username.clone();
        tokio::spawn(async move {
            tracing::info!("trying message send");
            while let Some(Ok(msg)) = receiver.next().await {
                match msg {
                    Message::Binary(bytes) => {
                        tracing::debug!("user {username} sent {} bytes", bytes.len());
                        let _ = tx.send((Some(slot), Message::Binary(bytes)));
                    }
                    Message::Text(text) => {
                        handle_text(&state, &channel, &username, slot, &tx, text.as_str()).await
                    }
                    Message::Close(_) => break,
                    _ => {}
                }
            }
            tracing::info!("out of message send");
        })
    };

    tokio::select! {
        _ = (&mut send_messages) => recv_messages.abort(),
        _ = (&mut recv_messages) => send_messages.abort(),
    };

    let mut rooms = state.rooms.lock().unwrap();
    if let Some(room) = rooms.get_mut(&channel) {
        let now_empty = {
            let mut users = room.users.lock().unwrap();
            users.remove(&username);
            users.is_empty()
        };
        room.results.clear();
        let _ = room
            .tx
            .send((None, Message::from(r#"{"type":"opponent_left"}"#)));
        if now_empty {
            rooms.remove(&channel);
        }
    }

    tracing::info!("user {username} left");
}

fn reject_result(tx: &broadcast::Sender<RoomMessage>, slot: usize) {
    let _ = tx.send((
        Some(1 - slot),
        Message::from(r#"{"type":"error","reason":"invalid_result"}"#),
    ));
}

async fn handle_text(
    state: &Arc<AppState>,
    channel: &str,
    username: &str,
    slot: usize,
    tx: &broadcast::Sender<RoomMessage>,
    raw: &str,
) {
    let Ok(ClientText::GameResult { score }) = serde_json::from_str(raw) else {
        reject_result(tx, slot);
        return;
    };
    if score.iter().any(|s| *s < 0) {
        reject_result(tx, slot);
        return;
    }

    enum Outcome {
        Wait,
        Mismatch,
        Save(String, String),
    }

    let outcome = {
        let mut rooms = state.rooms.lock().unwrap();
        let Some(room) = rooms.get_mut(channel) else {
            return;
        };
        if room.saved {
            return;
        }
        room.results.insert(slot, (username.to_owned(), score));
        if room.results.len() < 2 {
            Outcome::Wait
        } else if room.results.values().all(|(_, s)| *s == score) {
            room.saved = true;
            Outcome::Save(room.results[&0].0.clone(), room.results[&1].0.clone())
        } else {
            room.results.clear();
            Outcome::Mismatch
        }
    };

    match outcome {
        Outcome::Wait => {}
        Outcome::Mismatch => {
            let _ = tx.send((
                None,
                Message::from(r#"{"type":"error","reason":"result_mismatch"}"#),
            ));
        }
        Outcome::Save(p1, p2) => {
            match db::save_match(&state.db, &p1, &p2, score[0], score[1]).await {
                Ok(id) => {
                    tracing::info!("match {id} saved: {p1} {} - {} {p2}", score[0], score[1]);
                    // Im chaching matches only for the cqche test
                    cache::invalidate(&state.redis, cache::MATCHES_KEY).await;
                    if let Some(room) = state.rooms.lock().unwrap().get_mut(channel) {
                        room.saved = false;
                        room.results.clear();
                    }
                    let _ = tx.send((
                        None,
                        Message::from(format!(r#"{{"type":"saved","match_id":{id}}}"#)),
                    ));
                }
                Err(e) => {
                    tracing::error!("save_match failed: {e}");
                    if let Some(room) = state.rooms.lock().unwrap().get_mut(channel) {
                        room.saved = false;
                        room.results.clear();
                    }
                    let _ = tx.send((
                        None,
                        Message::from(r#"{"type":"error","reason":"db_error"}"#),
                    ));
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn slot(j: Join) -> usize {
        match j {
            Join::Slot(s) => s,
            _ => panic!("expected a slot"),
        }
    }

    #[test]
    fn two_players_get_slots_0_and_1() {
        let mut users = HashMap::new();
        assert_eq!(slot(join_room(&mut users, "alice")), 0);
        assert_eq!(slot(join_room(&mut users, "bob")), 1);
    }

    #[test]
    fn replacement_player_does_not_share_a_slot() {
        let mut users = HashMap::new();
        join_room(&mut users, "alice");
        join_room(&mut users, "bob");
        users.remove("alice");
        assert_eq!(slot(join_room(&mut users, "carol")), 0);
        assert_eq!(users["bob"], 1);
    }

    #[test]
    fn full_and_taken() {
        let mut users = HashMap::new();
        join_room(&mut users, "alice");
        assert!(matches!(join_room(&mut users, "alice"), Join::Taken));
        join_room(&mut users, "bob");
        assert!(matches!(join_room(&mut users, "carol"), Join::Full));
    }
}
