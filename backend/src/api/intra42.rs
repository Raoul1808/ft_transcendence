use axum::{
    Json,
    extract::Query,
    response::{Html, IntoResponse},
};
use serde::Deserialize;
use serde_json::json;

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

pub async fn callback(Json(callback): Json<Callback>) -> Result<impl IntoResponse, crate::Error> {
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

    // TODO: change error maybe
    let user_id = user_info["id"].as_u64().ok_or(crate::Error::NotFound)?;

    // TODO: insert in database

    Ok(user_id.to_string())
}
