use std::sync::Arc;

use axum::{
    Json,
    extract::{Query, State},
    response::{Html, IntoResponse},
};
use serde::Deserialize;
use serde_json::json;
use tower_sessions::Session;

use crate::{
    AppState,
    auth::{SESSION_USER_KEY, SessionUser},
    db,
};

#[inline]
fn var(name: &str) -> String {
    std::env::var(name).unwrap()
}

pub async fn login() -> impl IntoResponse {
    let client_id = var("FT_CLIENT_ID");
    let redirect_url = var("FT_REDIRECT_URL");
    let auth_url = format!(
        "https://api.intra.42.fr/oauth/authorize?client_id={}&redirect_uri={}&response_type=code",
        client_id, redirect_url
    );
    Json(json!({"url": auth_url}))
}

pub async fn callback_get(Query(callback): Query<Callback>) -> impl IntoResponse {
    Html(callback.code)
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
    let client_id = var("FT_CLIENT_ID");
    let client_secret = var("FT_CLIENT_SECRET");
    let redirect_url = var("FT_REDIRECT_URL");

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

    // TODO: change errors!!!!
    let user_id = user_info["id"].as_i64().ok_or(crate::Error::NotFound)? as i32;
    let login = user_info["login"].as_str().ok_or(crate::Error::NotFound)?;

    let account = db::find_account_by_intra_id(&state.db, user_id).await?;
    let account = if let Some(account) = account {
        account
    } else {
        db::create_account_with_intra_id(&state.db, login, user_id).await?;
        db::find_account_by_intra_id(&state.db, user_id)
            .await?
            .ok_or(crate::Error::NotFound)?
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
