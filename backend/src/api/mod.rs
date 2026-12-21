use std::sync::Arc;

use axum::{
    Json, Router,
    extract::Request,
    middleware::{Next, from_fn},
    response::{IntoResponse, Response},
    routing::{delete, get, post, put},
};
use serde::Serialize;

use crate::AppState;

pub mod auth;
mod friends;
mod game;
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
        (
            err.status_code(),
            Json(Message {
                message: err.to_string(),
            }),
        )
            .into_response()
    } else {
        response
    }
}

pub fn build_router() -> Router<Arc<AppState>> {
    Router::new()
        .route("/matches", get(game::matches))
        .route("/users/{username}/matches", get(game::user_matches))
        .route("/register", post(auth::register))
        .route("/login", post(auth::login))
        .route("/logout", post(auth::logout))
        .route("/oauth/42/login", get(intra42::login))
        .route(
            "/oauth/42/callback",
            get(intra42::callback_get).post(intra42::callback),
        )
        .route("/totp/generate", post(totp::generate))
        .route("/totp/validate", post(totp::validate))
        .route("/totp/verify", post(totp::verify))
        .route("/totp/remove", post(totp::remove))
        .route("/oauth/42/link", post(intra42::link))
        .route("/oauth/42/complete", post(intra42::complete))
        .route("/me", get(auth::me))
        .route("/me/username", put(auth::update_username))
        .route("/me/gravatar", put(auth::set_gravatar))
        .route("/me/password", put(auth::change_password))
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
