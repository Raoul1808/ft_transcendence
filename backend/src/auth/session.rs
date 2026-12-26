use std::sync::Arc;

use axum::{
    extract::{Request, State},
    middleware::Next,
    response::Response,
};
use serde::{Deserialize, Serialize};
use tower_sessions::Session;

use crate::{AppState, cache};

pub const SESSION_USER_KEY: &str = "user";
pub const SESSION_TOTP_LOGIN_KEY: &str = "totp_login";

#[derive(Serialize, Deserialize, Clone)]
pub struct SessionUser {
    pub id: i64,
    pub username: String,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct SessionTotpLogin {
    pub id: i64,
    pub username: String,
}

pub async fn current_user(session: &Session) -> Option<SessionUser> {
    session.get(SESSION_USER_KEY).await.ok().flatten()
}

pub async fn current_totp_login(session: &Session) -> Option<SessionTotpLogin> {
    session.get(SESSION_TOTP_LOGIN_KEY).await.ok().flatten()
}

pub async fn track_session(
    State(state): State<Arc<AppState>>,
    session: Session,
    request: Request,
    next: Next,
) -> Result<Response, crate::Error> {
    if let Some(user) = current_user(&session).await {
        if cache::is_deleted(&state.redis, user.id).await {
            let _ = session.flush().await;
            return Err(crate::Error::Unauthorized);
        }
        let redis = state.redis.clone();
        tokio::spawn(async move { cache::mark_online(&redis, user.id).await });
    }
    Ok(next.run(request).await)
}
