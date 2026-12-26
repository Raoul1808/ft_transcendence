use std::sync::Arc;

use axum::{Json, extract::State, http::StatusCode};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use totp_rs::Builder;
use tower_sessions::Session;

use crate::{
    AppState,
    auth::{
        SESSION_TOTP_LOGIN_KEY, SESSION_USER_KEY, SessionTotpLogin, SessionUser,
        current_totp_login, current_user,
    },
    cache, db,
};

#[derive(Serialize)]
pub struct TotpUrl {
    totp: String,
}

pub async fn generate(
    session: Session,
    State(state): State<Arc<AppState>>,
) -> Result<Json<TotpUrl>, crate::Error> {
    let user = current_user(&session)
        .await
        .ok_or(crate::Error::Unauthorized)?;
    let account = db::find_account_by_id(&state.db, user.id)
        .await?
        .ok_or(crate::Error::Unauthorized)?;
    if account.totp_secret.is_some() {
        return Err(crate::Error::TotpAlreadySetup);
    }
    let totp = totp_rs::Builder::new()
        .with_algorithm(totp_rs::Algorithm::SHA1)
        // no need for .with_secret() since feature `gen_secret` is enabled
        .with_account_name(account.email.as_str())
        .with_issuer(Some("Wizarena"))
        .build()?;

    let url = totp.to_url()?;

    cache::set_with_ttl(
        &state.redis,
        &format!("totp_setup_{}", user.id),
        &totp.secret().to_base32(),
        180, // 3 minutes
    )
    .await;

    Ok(Json(TotpUrl { totp: url }))
}

#[derive(Deserialize)]
pub struct TotpToken {
    token: String,
}

pub async fn validate(
    session: Session,
    State(state): State<Arc<AppState>>,
    Json(token): Json<TotpToken>,
) -> Result<Json<Value>, crate::Error> {
    let user = current_user(&session)
        .await
        .ok_or(crate::Error::Unauthorized)?;
    let account = db::find_account_by_id(&state.db, user.id)
        .await?
        .ok_or(crate::Error::Unauthorized)?;
    let totp_setup_key = format!("totp_setup_{}", user.id);
    let secret = cache::get(&state.redis, &totp_setup_key)
        .await
        .ok_or(crate::Error::TotpExpired)?;

    let totp = Builder::new()
        .with_algorithm(totp_rs::Algorithm::SHA1)
        .with_secret(
            totp_rs::Secret::try_from_base32(&secret)
                .map_err(|_| crate::Error::InvalidTotpSecret)?,
        )
        .with_account_name(account.email.as_str())
        .with_issuer(Some("wizarena"))
        .build()?;

    let opt = totp.check_current(&token.token);
    if opt.is_none() {
        return Err(crate::Error::InvalidTotpCode);
    }

    db::insert_totp_secret(&state.db, user.id, &secret).await?;
    cache::invalidate(&state.redis, &totp_setup_key).await;

    Ok(Json(json!({"message": "totp registered"})))
}

pub async fn verify(
    session: Session,
    State(state): State<Arc<AppState>>,
    Json(token): Json<TotpToken>,
) -> Result<Json<SessionUser>, crate::Error> {
    let user = current_totp_login(&session)
        .await
        .ok_or(crate::Error::Unauthorized)?;
    let account = db::find_account_by_id(&state.db, user.id)
        .await?
        .ok_or(crate::Error::Unauthorized)?;
    let Some(secret) = account.totp_secret else {
        return Err(crate::Error::TotpNotSetup);
    };

    let totp = Builder::new()
        .with_algorithm(totp_rs::Algorithm::SHA1)
        .with_secret(
            totp_rs::Secret::try_from_base32(&secret)
                .map_err(|_| crate::Error::InvalidTotpSecret)?,
        )
        .with_account_name(account.email.as_str())
        .with_issuer(Some("wizarena"))
        .build()?;

    let opt = totp.check_current(&token.token);
    if opt.is_none() {
        return Err(crate::Error::InvalidTotpCode);
    }

    session
        .remove::<SessionTotpLogin>(SESSION_TOTP_LOGIN_KEY)
        .await?;
    let user = SessionUser {
        id: account.id,
        username: account.username,
    };
    session.cycle_id().await?;
    session.insert(SESSION_USER_KEY, user.clone()).await?;
    Ok(Json(user))
}

pub async fn remove(
    session: Session,
    State(state): State<Arc<AppState>>,
) -> Result<StatusCode, crate::Error> {
    let user = current_user(&session)
        .await
        .ok_or(crate::Error::Unauthorized)?;
    let account = db::find_account_by_id(&state.db, user.id)
        .await?
        .ok_or(crate::Error::Unauthorized)?;
    if account.totp_secret.is_none() {
        return Err(crate::Error::TotpNotSetup);
    }
    db::remove_totp_secret(&state.db, account.id).await?;
    Ok(StatusCode::NO_CONTENT)
}
