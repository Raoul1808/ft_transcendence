use serde::{Deserialize, Serialize};
use tower_sessions::Session;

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
