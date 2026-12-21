use std::{sync::Arc, time::Duration};

use axum::{Json, extract::State, http::StatusCode, response::IntoResponse};
use serde::{Deserialize, Serialize};
use tower_sessions::Session;
use tower_sessions_redis_store::fred::prelude::*;
use uuid::Uuid;

use crate::{
    AppState,
    auth::{SessionUser, current_user},
};

const WAITING_KEY: &str = "matchmaking:waiting";
const WAITING_TTL_SECS: i64 = 30;
const REDIS_TIMEOUT: Duration = Duration::from_millis(300);
const MAX_TRIES: usize = 3;

#[derive(Serialize, Deserialize)]
struct Waiting {
    player_id: i64,
    room: String,
}

#[derive(Serialize)]
struct Queued {
    status: &'static str,
    room: String,
}

async fn require_user(session: &Session) -> Result<SessionUser, crate::Error> {
    current_user(session)
        .await
        .ok_or(crate::Error::Unauthorized)
}

fn redis_failed<E: std::fmt::Display>(e: E) -> crate::Error {
    tracing::warn!("redis matchmaking failed: {e}");
    crate::Error::CacheUnavailable
}

async fn peek(pool: &Pool) -> Result<Option<String>, crate::Error> {
    tokio::time::timeout(REDIS_TIMEOUT, pool.get::<Option<String>, _>(WAITING_KEY))
        .await
        .map_err(redis_failed)?
        .map_err(redis_failed)
}

async fn take(pool: &Pool) -> Result<Option<String>, crate::Error> {
    tokio::time::timeout(REDIS_TIMEOUT, pool.getdel::<Option<String>, _>(WAITING_KEY))
        .await
        .map_err(redis_failed)?
        .map_err(redis_failed)
}

async fn put_if_empty(pool: &Pool, value: &str) -> Result<bool, crate::Error> {
    let fut = pool.set::<Option<String>, _, _>(
        WAITING_KEY,
        value,
        Some(Expiration::EX(WAITING_TTL_SECS)),
        Some(SetOptions::NX),
        false,
    );
    let stored = tokio::time::timeout(REDIS_TIMEOUT, fut)
        .await
        .map_err(redis_failed)?
        .map_err(redis_failed)?;
    Ok(stored.is_some())
}

async fn drop_entry(pool: &Pool) -> Result<(), crate::Error> {
    tokio::time::timeout(REDIS_TIMEOUT, pool.del::<(), _>(WAITING_KEY))
        .await
        .map_err(redis_failed)?
        .map_err(redis_failed)
}

fn waiting_response(room: String) -> axum::response::Response {
    (
        StatusCode::ACCEPTED,
        Json(Queued {
            status: "waiting",
            room,
        }),
    )
        .into_response()
}

fn matched_response(room: String) -> axum::response::Response {
    (
        StatusCode::OK,
        Json(Queued {
            status: "matched",
            room,
        }),
    )
        .into_response()
}

pub async fn queue(
    State(state): State<Arc<AppState>>,
    session: Session,
) -> Result<axum::response::Response, crate::Error> {
    let me = require_user(&session).await?;

    for _ in 0..MAX_TRIES {
        let Some(raw) = peek(&state.redis).await? else {
            let waiting = Waiting {
                player_id: me.id,
                room: format!("qp-{}", Uuid::new_v4()),
            };
            let value = serde_json::to_string(&waiting).map_err(redis_failed)?;
            if put_if_empty(&state.redis, &value).await? {
                return Ok(waiting_response(waiting.room));
            }
            continue;
        };

        let Ok(waiting) = serde_json::from_str::<Waiting>(&raw) else {
            drop_entry(&state.redis).await?;
            continue;
        };
        if waiting.player_id == me.id {
            return Ok(waiting_response(waiting.room));
        }

        let Some(taken) = take(&state.redis).await? else {
            continue;
        };
        let Ok(waiting) = serde_json::from_str::<Waiting>(&taken) else {
            continue;
        };
        if waiting.player_id == me.id {
            put_if_empty(&state.redis, &taken).await?;
            return Ok(waiting_response(waiting.room));
        }
        return Ok(matched_response(waiting.room));
    }

    Err(crate::Error::CacheUnavailable)
}

pub async fn cancel(
    State(state): State<Arc<AppState>>,
    session: Session,
) -> Result<StatusCode, crate::Error> {
    let me = require_user(&session).await?;

    if let Some(raw) = peek(&state.redis).await?
        && serde_json::from_str::<Waiting>(&raw).is_ok_and(|waiting| waiting.player_id == me.id)
    {
        drop_entry(&state.redis).await?;
    }
    Ok(StatusCode::NO_CONTENT)
}
