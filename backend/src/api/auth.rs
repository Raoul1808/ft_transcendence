use std::sync::Arc;

use axum::{
    Json,
    body::Bytes,
    extract::State,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use email_address::EmailAddress;
use serde::{Deserialize, Serialize};
use serde_json::json;
use tower_sessions::Session;

use crate::{
    AppState,
    auth::{
        SESSION_TOTP_LOGIN_KEY, SESSION_USER_KEY, SessionTotpLogin, SessionUser, current_user,
        hash_password, verify_password,
    },
    cache,
    db::{self, AccountRow},
};

#[derive(Deserialize)]
pub struct Credentials {
    username: String,
    email: String,
    password: String,
}

pub const DELETED_USERNAME_PREFIX: &str = "deleted_user_";

pub fn valid_email(raw: &str) -> bool {
    let lower = raw.to_lowercase();
    let reserved = lower.starts_with("deleted.") && lower.ends_with("@wizarena.com");
    raw.len() <= 254 && !reserved && EmailAddress::is_valid(raw)
}

pub fn validate_username(raw: &str) -> Result<String, crate::Error> {
    let username = raw.trim().to_string();
    if username.is_empty() || username.chars().count() > 32 {
        return Err(crate::Error::InvalidUsernameLength);
    }
    if username.starts_with(DELETED_USERNAME_PREFIX) {
        return Err(crate::Error::ReservedUsername);
    }
    Ok(username)
}

pub async fn register(
    State(state): State<Arc<AppState>>,
    Json(creds): Json<Credentials>,
) -> Result<Response, crate::Error> {
    let username = validate_username(&creds.username)?;
    let len = creds.password.chars().count();
    if !(8..=128).contains(&len) {
        return Err(crate::Error::InvalidPasswordLength);
    }

    let password = creds.password;
    let email = creds.email;
    if !valid_email(&email) {
        return Err(crate::Error::InvalidEmail);
    }
    let hash = tokio::task::spawn_blocking(move || hash_password(&password)).await??;

    match db::create_account_with_password(&state.db, &username, &email, &hash).await? {
        Some(id) => Ok((StatusCode::CREATED, Json(SessionUser { id, username })).into_response()),
        None => Err(crate::Error::UsernameOrEmailTaken),
    }
}

#[derive(Deserialize)]
pub struct LoginCredentials {
    login: String,
    password: String,
}

pub async fn login(
    State(state): State<Arc<AppState>>,
    session: Session,
    Json(creds): Json<LoginCredentials>,
) -> Result<Response, crate::Error> {
    let account = match db::find_account_by_username(&state.db, creds.login.trim()).await? {
        Some(a) => a,
        None => match db::find_account_by_email(&state.db, creds.login.trim()).await? {
            Some(a) => a,
            None => {
                return Err(crate::Error::Unauthorized);
            }
        },
    };

    let AccountRow {
        id,
        username,
        password_hash,
        totp_secret,
        ..
    } = account;
    let Some(stored_hash) = password_hash else {
        return Err(crate::Error::NoPassword);
    };

    let password = creds.password;
    let ok = tokio::task::spawn_blocking(move || verify_password(&password, &stored_hash))
        .await
        .unwrap_or(false);
    if !ok {
        return Err(crate::Error::Unauthorized);
    }

    session.cycle_id().await?;

    if totp_secret.is_some() {
        let user = SessionTotpLogin { id, username };
        session.insert(SESSION_TOTP_LOGIN_KEY, user.clone()).await?;
        Ok(Json(json!({"message": "totp required"})).into_response())
    } else {
        let user = SessionUser { id, username };
        session.insert(SESSION_USER_KEY, user.clone()).await?;
        Ok(Json(user).into_response())
    }
}

pub async fn logout(session: Session) -> Result<StatusCode, crate::Error> {
    session.flush().await?;
    Ok(StatusCode::NO_CONTENT)
}

#[derive(Serialize)]
struct MeResponse {
    id: i64,
    username: String,
    email: String,
    intra42: bool,
    password: bool,
    totp: bool,
    gravatar_url: Option<String>,
    avatar: i32,
    banner: i32,
}

pub async fn me(
    State(state): State<Arc<AppState>>,
    session: Session,
) -> Result<Response, crate::Error> {
    let user = current_user(&session)
        .await
        .ok_or(crate::Error::Unauthorized)?;
    let account = db::find_account_by_id(&state.db, user.id)
        .await?
        .ok_or(crate::Error::Unauthorized)?;
    let gravatar_url = account
        .use_gravatar
        .then(|| format!("/api/user/{}/gravatar", user.username));
    Ok(Json(MeResponse {
        id: account.id,
        username: account.username,
        email: account.email,
        intra42: account.intra_42_id.is_some(),
        password: account.password_hash.is_some(),
        totp: account.totp_secret.is_some(),
        gravatar_url,
        avatar: account.avatar,
        banner: account.banner,
    })
    .into_response())
}

#[derive(Deserialize)]
pub struct SetGravatar {
    enable: bool,
}

pub async fn set_gravatar(
    State(state): State<Arc<AppState>>,
    session: Session,
    Json(SetGravatar { enable }): Json<SetGravatar>,
) -> Result<Response, crate::Error> {
    let user = current_user(&session)
        .await
        .ok_or(crate::Error::Unauthorized)?;
    let account = db::find_account_by_id(&state.db, user.id)
        .await?
        .ok_or(crate::Error::Unauthorized)?;
    db::set_use_gravatar(&state.db, account.id, enable).await?;
    let gravatar_url = enable.then(|| format!("/api/user/{}/gravatar", user.username));
    let avatar = if enable {
        0
    } else if account.avatar == 0 {
        1
    } else {
        account.avatar
    };
    Ok(Json(json!({"gravatar_url": gravatar_url, "avatar": avatar})).into_response())
}

const MAX_AVATAR_ID: i32 = 20;
const MAX_BANNER_ID: i32 = 20;

#[derive(Deserialize)]
pub struct SetAppearance {
    avatar: Option<i32>,
    banner: Option<i32>,
}

pub async fn set_appearance(
    State(state): State<Arc<AppState>>,
    session: Session,
    Json(body): Json<SetAppearance>,
) -> Result<Response, crate::Error> {
    let user = current_user(&session)
        .await
        .ok_or(crate::Error::Unauthorized)?;
    if body.avatar.is_none() && body.banner.is_none() {
        return Err(crate::Error::InvalidAppearance);
    }
    if body
        .avatar
        .is_some_and(|a| !(0..=MAX_AVATAR_ID).contains(&a))
        || body
            .banner
            .is_some_and(|b| !(0..=MAX_BANNER_ID).contains(&b))
    {
        return Err(crate::Error::InvalidAppearance);
    }
    if !db::set_appearance(&state.db, user.id, body.avatar, body.banner).await? {
        return Err(crate::Error::Unauthorized);
    }
    let account = db::find_account_by_id(&state.db, user.id)
        .await?
        .ok_or(crate::Error::Unauthorized)?;
    let gravatar_url = account
        .use_gravatar
        .then(|| format!("/api/user/{}/gravatar", user.username));
    Ok(Json(json!({
        "avatar": account.avatar,
        "banner": account.banner,
        "gravatar_url": gravatar_url,
    }))
    .into_response())
}

#[derive(Deserialize)]
pub struct UpdateUsername {
    username: String,
    current_password: Option<String>,
}

pub async fn update_username(
    State(state): State<Arc<AppState>>,
    session: Session,
    Json(body): Json<UpdateUsername>,
) -> Result<Response, crate::Error> {
    let me = current_user(&session)
        .await
        .ok_or(crate::Error::Unauthorized)?;
    let new_username = validate_username(&body.username)?;

    let account = db::find_account_by_id(&state.db, me.id)
        .await?
        .ok_or(crate::Error::NotFound)?;

    if let Some(stored_hash) = account.password_hash {
        let password = body.current_password.ok_or(crate::Error::WrongPassword)?;
        let ok = tokio::task::spawn_blocking(move || verify_password(&password, &stored_hash))
            .await
            .unwrap_or(false);
        if !ok {
            return Err(crate::Error::WrongPassword);
        }
    }

    match db::rename_player(&state.db, me.id, &new_username).await {
        Ok(true) => {}
        Ok(false) => return Err(crate::Error::NotFound),
        Err(e) if db::is_unique_violation(&e) => return Err(crate::Error::UsernameOrEmailTaken),
        Err(e) => return Err(e.into()),
    }

    let user = SessionUser {
        id: me.id,
        username: new_username,
    };
    session.insert(SESSION_USER_KEY, user.clone()).await?;
    cache::invalidate(&state.redis, cache::MATCHES_KEY).await;
    Ok(Json(user).into_response())
}

pub async fn ping(session: Session) -> Result<StatusCode, crate::Error> {
    current_user(&session)
        .await
        .ok_or(crate::Error::Unauthorized)?;
    Ok(StatusCode::NO_CONTENT)
}

#[derive(Deserialize)]
pub struct DeleteAccount {
    current_password: Option<String>,
}

pub async fn delete_account(
    State(state): State<Arc<AppState>>,
    session: Session,
    body: Bytes,
) -> Result<StatusCode, crate::Error> {
    let me = current_user(&session)
        .await
        .ok_or(crate::Error::Unauthorized)?;
    let account = db::find_account_by_id(&state.db, me.id)
        .await?
        .ok_or(crate::Error::Unauthorized)?;

    let current_password = if body.is_empty() {
        None
    } else {
        serde_json::from_slice::<DeleteAccount>(&body)
            .map_err(|_| crate::Error::InvalidInput)?
            .current_password
    };

    if let Some(stored_hash) = account.password_hash {
        let password = current_password.ok_or(crate::Error::WrongPassword)?;
        let ok = tokio::task::spawn_blocking(move || verify_password(&password, &stored_hash))
            .await
            .unwrap_or(false);
        if !ok {
            return Err(crate::Error::WrongPassword);
        }
    }

    match db::delete_player(&state.db, me.id).await {
        Ok(true) => {}
        Ok(false) => return Err(crate::Error::NotFound),
        Err(e) if db::is_unique_violation(&e) => return Err(crate::Error::UsernameOrEmailTaken),
        Err(e) => return Err(e.into()),
    }

    cache::mark_deleted(&state.redis, me.id).await;
    cache::invalidate(&state.redis, cache::MATCHES_KEY).await;
    session.flush().await?;
    Ok(StatusCode::NO_CONTENT)
}

#[derive(Deserialize)]
pub struct ChangePassword {
    current_password: Option<String>,
    new_password: String,
}

pub async fn change_password(
    State(state): State<Arc<AppState>>,
    session: Session,
    Json(body): Json<ChangePassword>,
) -> Result<StatusCode, crate::Error> {
    let me = current_user(&session)
        .await
        .ok_or(crate::Error::Unauthorized)?;

    let len = body.new_password.chars().count();
    if !(8..=128).contains(&len) {
        return Err(crate::Error::InvalidPasswordLength);
    }

    let account = db::find_account_by_id(&state.db, me.id)
        .await?
        .ok_or(crate::Error::Unauthorized)?;

    if let Some(stored_hash) = account.password_hash {
        let current = body.current_password.ok_or(crate::Error::WrongPassword)?;
        let ok = tokio::task::spawn_blocking(move || verify_password(&current, &stored_hash))
            .await
            .unwrap_or(false);
        if !ok {
            return Err(crate::Error::WrongPassword);
        }
    }

    let new_password = body.new_password;
    let hash = tokio::task::spawn_blocking(move || hash_password(&new_password)).await??;

    if !db::update_password_hash(&state.db, me.id, &hash).await? {
        return Err(crate::Error::NotFound);
    }

    session.cycle_id().await?;
    Ok(StatusCode::NO_CONTENT)
}
