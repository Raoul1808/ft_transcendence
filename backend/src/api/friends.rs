use std::sync::Arc;

use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde::{Deserialize, Serialize};
use tower_sessions::Session;

use crate::{
    AppState,
    auth::{SessionUser, current_user},
    db::{self, FriendRow, RequestOutcome},
};

async fn require_user(session: &Session) -> Result<SessionUser, crate::Error> {
    current_user(session)
        .await
        .ok_or(crate::Error::Unauthorized)
}

async fn target_id(state: &AppState, me: i64, username: &str) -> Result<i64, crate::Error> {
    let id = db::find_player_id(&state.db, username.trim())
        .await?
        .ok_or(crate::Error::NotFound)?;
    if id == me {
        return Err(crate::Error::SelfTarget);
    }
    Ok(id)
}

pub async fn list(
    State(state): State<Arc<AppState>>,
    session: Session,
) -> Result<Json<Vec<FriendRow>>, crate::Error> {
    let me = require_user(&session).await?;
    Ok(Json(db::list_friends(&state.db, me.id).await?))
}

#[derive(Serialize)]
pub struct Requests {
    incoming: Vec<FriendRow>,
    sent: Vec<FriendRow>,
}

pub async fn requests(
    State(state): State<Arc<AppState>>,
    session: Session,
) -> Result<Json<Requests>, crate::Error> {
    let me = require_user(&session).await?;
    let incoming = db::list_incoming_requests(&state.db, me.id).await?;
    let sent = db::list_sent_requests(&state.db, me.id).await?;
    Ok(Json(Requests { incoming, sent }))
}

#[derive(Deserialize)]
pub struct AddFriend {
    username: String,
}

pub async fn send_request(
    State(state): State<Arc<AppState>>,
    session: Session,
    Json(body): Json<AddFriend>,
) -> Result<Response, crate::Error> {
    let me = require_user(&session).await?;
    let other = target_id(&state, me.id, &body.username).await?;

    match db::send_friend_request(&state.db, me.id, other).await? {
        RequestOutcome::Sent => Ok(StatusCode::CREATED.into_response()),
        RequestOutcome::Accepted => Ok(StatusCode::OK.into_response()),
        RequestOutcome::AlreadyExists => Err(crate::Error::FriendshipExists),
    }
}

pub async fn accept(
    State(state): State<Arc<AppState>>,
    session: Session,
    Path(username): Path<String>,
) -> Result<StatusCode, crate::Error> {
    let me = require_user(&session).await?;
    let other = target_id(&state, me.id, &username).await?;

    if db::accept_friend_request(&state.db, me.id, other).await? {
        Ok(StatusCode::NO_CONTENT)
    } else {
        Err(crate::Error::NotFound)
    }
}

pub async fn remove(
    State(state): State<Arc<AppState>>,
    session: Session,
    Path(username): Path<String>,
) -> Result<StatusCode, crate::Error> {
    let me = require_user(&session).await?;
    let other = target_id(&state, me.id, &username).await?;

    if db::remove_friendship(&state.db, me.id, other).await? {
        Ok(StatusCode::NO_CONTENT)
    } else {
        Err(crate::Error::NotFound)
    }
}
