use std::{sync::Arc, time::Duration};

use axum::{
    Json, Router,
    extract::Request,
    http::header,
    middleware::{Next, from_fn},
    response::{IntoResponse, Response},
    routing::{delete, get, post, put},
};
use serde::Serialize;
use tower_governor::{
    GovernorLayer, governor::GovernorConfigBuilder, key_extractor::SmartIpKeyExtractor,
};

use crate::AppState;

pub mod auth;
mod friends;
mod game;
mod gravatar;
mod intra42;
pub mod invite;
mod matchmaking;
mod totp;

#[derive(Serialize)]
struct Message {
    message: String,
}

async fn jsonize(request: Request, next: Next) -> Response {
    let response = next.run(request).await;
    if let Some(err) = response.extensions().get::<Arc<crate::Error>>() {
        return (
            err.status_code(),
            Json(Message {
                message: err.to_string(),
            }),
        )
            .into_response();
    }

    let status = response.status();
    let is_json = response
        .headers()
        .get(header::CONTENT_TYPE)
        .is_some_and(|v| v.as_bytes().starts_with(b"application/json"));
    if !(status.is_client_error() || status.is_server_error()) || is_json {
        return response;
    }

    let (mut parts, body) = response.into_parts();
    let text = match axum::body::to_bytes(body, 4096).await {
        Ok(bytes) => String::from_utf8_lossy(&bytes).trim().to_owned(),
        Err(_) => String::new(),
    };
    let message = if text.is_empty() {
        status.canonical_reason().unwrap_or("error").to_lowercase()
    } else {
        text
    };
    parts.headers.remove(header::CONTENT_TYPE);
    parts.headers.remove(header::CONTENT_LENGTH);
    (parts, Json(Message { message })).into_response()
}

pub fn build_router() -> Router<Arc<AppState>> {
    let totp_rate_limiter_conf = GovernorConfigBuilder::default()
        .burst_size(5)
        .per_second(20)
        .key_extractor(SmartIpKeyExtractor)
        .use_headers()
        .finish()
        .unwrap();

    let governor_limiter = totp_rate_limiter_conf.limiter().clone();
    let interval = Duration::from_secs(60);
    tokio::spawn(async move {
        loop {
            tokio::time::sleep(interval).await;
            governor_limiter.retain_recent();
        }
    });

    let login_rate_limiter_conf = GovernorConfigBuilder::default()
        .burst_size(20)
        .per_second(3)
        .key_extractor(SmartIpKeyExtractor)
        .use_headers()
        .finish()
        .unwrap();

    let governor_limiter = login_rate_limiter_conf.limiter().clone();
    tokio::spawn(async move {
        loop {
            tokio::time::sleep(interval).await;
            governor_limiter.retain_recent();
        }
    });

    Router::new()
        .route("/matches", get(game::matches))
        .route("/users/{username}", get(game::user_profile))
        .route("/users/{username}/matches", get(game::user_matches))
        .route("/register", post(auth::register))
        .route(
            "/login",
            post(auth::login).layer(GovernorLayer::new(login_rate_limiter_conf)),
        )
        .route("/logout", post(auth::logout))
        .route("/oauth/42/login", get(intra42::login))
        .route(
            "/oauth/42/callback",
            get(intra42::callback_get).post(intra42::callback),
        )
        .route("/totp/generate", post(totp::generate))
        .route("/totp/validate", post(totp::validate))
        .route(
            "/totp/verify",
            post(totp::verify).layer(GovernorLayer::new(totp_rate_limiter_conf)),
        )
        .route("/totp/remove", post(totp::remove))
        .route("/oauth/42/link", post(intra42::link))
        .route("/oauth/42/complete", post(intra42::complete))
        .route("/me", get(auth::me).delete(auth::delete_account))
        .route("/me/ping", post(auth::ping))
        .route("/me/username", put(auth::update_username))
        .route("/me/gravatar", put(auth::set_gravatar))
        .route("/me/appearance", put(auth::set_appearance))
        .route("/me/password", put(auth::change_password))
        .route("/user/{username}/gravatar", get(gravatar::get_gravatar))
        .route("/friends", get(friends::list))
        .route(
            "/friends/requests",
            get(friends::requests).post(friends::send_request),
        )
        .route("/friends/requests/{username}/accept", post(friends::accept))
        .route("/friends/{username}", delete(friends::remove))
        .route("/invites", get(invite::list).post(invite::create))
        .route("/invites/from/{username}", delete(invite::decline))
        .route("/invites/to/{username}", delete(invite::cancel))
        .route(
            "/matchmaking",
            post(matchmaking::queue).delete(matchmaking::cancel),
        )
        .layer(from_fn(jsonize))
}
