use std::sync::Arc;

use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde::{Deserialize, Serialize};
use tower_sessions::Session;
use uuid::Uuid;

use crate::{
    AppState,
    auth::{SessionUser, current_user},
    cache::{self, InviteCreate},
    db,
};

pub const ROOM_PREFIX: &str = "inv-";

async fn require_user(session: &Session) -> Result<SessionUser, crate::Error> {
    current_user(session)
        .await
        .ok_or(crate::Error::Unauthorized)
}

#[derive(Deserialize)]
pub struct NewInvite {
    username: String,
}

#[derive(Serialize)]
struct Created {
    room: String,
}

pub async fn create(
    State(state): State<Arc<AppState>>,
    session: Session,
    Json(body): Json<NewInvite>,
) -> Result<Response, crate::Error> {
    let me = require_user(&session).await?;

    let friend = db::find_friend_by_name(&state.db, me.id, body.username.trim())
        .await?
        .ok_or(crate::Error::NotFound)?;

    let room = format!("{ROOM_PREFIX}{}-{}", me.id, Uuid::new_v4());

    match cache::create_invite(&state.redis, me.id, friend, &room).await {
        InviteCreate::Created => Ok((StatusCode::CREATED, Json(Created { room })).into_response()),
        InviteCreate::AlreadyPending => Err(crate::Error::InvitePending),
        InviteCreate::Unavailable => Err(crate::Error::CacheUnavailable),
    }
}

#[derive(Serialize)]
pub struct Invite {
    from: String,
    room: String,
}

pub async fn list(
    State(state): State<Arc<AppState>>,
    session: Session,
) -> Result<Json<Vec<Invite>>, crate::Error> {
    let me = require_user(&session).await?;

    let friends = db::list_friends(&state.db, me.id).await?;
    let keys = friends
        .iter()
        .map(|f| cache::invite_key(f.id, me.id))
        .collect();
    let rooms = cache::get_invites(&state.redis, keys).await;

    let invites = friends
        .into_iter()
        .zip(rooms)
        .filter_map(|(friend, room)| {
            room.map(|room| Invite {
                from: friend.username,
                room,
            })
        })
        .collect();
    Ok(Json(invites))
}

pub async fn decline(
    State(state): State<Arc<AppState>>,
    session: Session,
    Path(username): Path<String>,
) -> Result<StatusCode, crate::Error> {
    let me = require_user(&session).await?;
    let from = db::find_player_id(&state.db, username.trim())
        .await?
        .ok_or(crate::Error::NotFound)?;
    cache::delete_invite(&state.redis, from, me.id).await;
    Ok(StatusCode::NO_CONTENT)
}

pub async fn cancel(
    State(state): State<Arc<AppState>>,
    session: Session,
    Path(username): Path<String>,
) -> Result<StatusCode, crate::Error> {
    let me = require_user(&session).await?;
    let to = db::find_player_id(&state.db, username.trim())
        .await?
        .ok_or(crate::Error::NotFound)?;
    cache::delete_invite(&state.redis, me.id, to).await;
    Ok(StatusCode::NO_CONTENT)
}
