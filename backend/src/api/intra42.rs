use std::sync::Arc;

use axum::{
    Json,
    extract::{Query, State},
    http::StatusCode,
    response::{Html, IntoResponse, Response},
};
use serde::Deserialize;
use serde_json::json;
use tower_sessions::Session;

use super::auth::{valid_email, validate_username};
use crate::{
    AppState,
    auth::{SESSION_USER_KEY, SessionUser, current_user},
    db,
};

const PENDING_INTRA_KEY: &str = "pending_intra_id";
const MODE_KEY: &str = "oauth_mode";
const MODE_LINK: &str = "link";

fn var(name: &str) -> Result<String, crate::Error> {
    std::env::var(name).map_err(|_| {
        tracing::error!("{name} is not set");
        crate::Error::IntraNotConfigured
    })
}

fn authorize_url() -> Result<String, crate::Error> {
    let client_id = var("FT_CLIENT_ID")?;
    let redirect_url = var("FT_REDIRECT_URL")?;
    Ok(format!(
        "https://api.intra.42.fr/oauth/authorize?client_id={}&redirect_uri={}&response_type=code",
        client_id, redirect_url
    ))
}

pub async fn login(session: Session) -> Result<impl IntoResponse, crate::Error> {
    let _ = session.remove::<String>(MODE_KEY).await;
    Ok(Json(json!({"url": authorize_url()?})))
}

pub async fn link(session: Session) -> Result<Response, crate::Error> {
    current_user(&session)
        .await
        .ok_or(crate::Error::Unauthorized)?;
    session.insert(MODE_KEY, MODE_LINK).await?;
    Ok(Json(json!({"url": authorize_url()?})).into_response())
}

pub async fn link_account(
    state: &AppState,
    session: &Session,
    intra_id: i32,
) -> Result<Response, crate::Error> {
    let me = current_user(session)
        .await
        .ok_or(crate::Error::Unauthorized)?;

    if let Some(owner) = db::find_account_by_intra_id(&state.db, intra_id).await? {
        return if owner.id == me.id {
            Ok(Json(me).into_response())
        } else {
            Err(crate::Error::IntraTaken)
        };
    }

    match db::link_intra_id(&state.db, me.id, intra_id).await {
        Ok(true) => Ok(Json(me).into_response()),
        Ok(false) => Err(crate::Error::AlreadyLinked),
        Err(e) if db::is_unique_violation(&e) => Err(crate::Error::IntraTaken),
        Err(e) => Err(e.into()),
    }
}

pub async fn callback_get(Query(callback): Query<Callback>) -> impl IntoResponse {
    Html(escape_html(&callback.code))
}

fn escape_html(raw: &str) -> String {
    raw.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&#39;")
}

#[derive(Deserialize)]
pub struct Callback {
    code: String,
}

pub async fn callback(
    session: Session,
    State(state): State<Arc<AppState>>,
    Json(callback): Json<Callback>,
) -> Result<impl IntoResponse, crate::Error> {
    let Callback { code } = callback;
    let linking = session.remove::<String>(MODE_KEY).await?.as_deref() == Some(MODE_LINK);
    let client_id = var("FT_CLIENT_ID")?;
    let client_secret = var("FT_CLIENT_SECRET")?;
    let redirect_url = var("FT_REDIRECT_URL")?;

    tracing::debug!("42 api callback");
    let token_resp: serde_json::Value = reqwest::Client::new()
        .post("https://api.intra.42.fr/oauth/token")
        .form(&[
            ("grant_type", "authorization_code"),
            ("client_id", client_id.as_str()),
            ("client_secret", client_secret.as_str()),
            ("code", code.as_str()),
            ("redirect_uri", redirect_url.as_str()),
        ])
        .send()
        .await?
        .json()
        .await?;

    let access_token = token_resp["access_token"]
        .as_str()
        .ok_or(crate::Error::NoAccessToken)?;

    let user_info: serde_json::Value = reqwest::Client::new()
        .get("https://api.intra.42.fr/v2/me")
        .bearer_auth(access_token)
        .send()
        .await?
        .json()
        .await?;

    let user_id = user_info["id"].as_i64().ok_or(crate::Error::No42Profile)? as i32;

    if linking {
        return link_account(&state, &session, user_id).await;
    }

    let Some(account) = db::find_account_by_intra_id(&state.db, user_id).await? else {
        session.insert(PENDING_INTRA_KEY, user_id).await?;
        return Ok((StatusCode::ACCEPTED, Json(json!({"needs_username": true}))).into_response());
    };

    let session_user = SessionUser {
        id: account.id,
        username: account.username,
    };

    session.cycle_id().await?;
    session
        .insert(SESSION_USER_KEY, session_user.clone())
        .await?;
    Ok(Json(session_user).into_response())
}

#[derive(Deserialize)]
pub struct Complete {
    username: String,
    email: String,
}

pub async fn complete(
    session: Session,
    State(state): State<Arc<AppState>>,
    Json(body): Json<Complete>,
) -> Result<Response, crate::Error> {
    let intra_id: i32 = session
        .get(PENDING_INTRA_KEY)
        .await?
        .ok_or(crate::Error::Unauthorized)?;
    let username = validate_username(&body.username)?;
    if !valid_email(&body.email) {
        return Err(crate::Error::InvalidEmail);
    }

    let id =
        match db::create_account_with_intra_id(&state.db, &username, &body.email, intra_id).await {
            Ok(Some(id)) => id,
            Ok(None) => return Err(crate::Error::UsernameOrEmailTaken),
            Err(e) if db::is_unique_violation(&e) => return Err(crate::Error::IntraTaken),
            Err(e) => return Err(e.into()),
        };

    session.remove::<i32>(PENDING_INTRA_KEY).await?;
    session.cycle_id().await?;
    let user = SessionUser { id, username };
    session.insert(SESSION_USER_KEY, user.clone()).await?;
    Ok((StatusCode::CREATED, Json(user)).into_response())
}
