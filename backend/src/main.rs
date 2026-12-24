use std::{
    collections::HashMap,
    io,
    sync::{Arc, Mutex},
};

use axum::{
    Router,
    extract::ws::Message,
    http::Method,
    middleware::from_fn_with_state,
    response::{Html, IntoResponse},
    routing::get,
};
use sqlx::PgPool;
use tokio::sync::broadcast;
use tower_http::{cors::CorsLayer, services::ServeDir};
use tower_sessions::{
    Expiry, SessionManagerLayer,
    cookie::{SameSite, time::Duration},
};
use tower_sessions_redis_store::{RedisStore, fred::prelude::Pool as RedisPool};
use tracing::info;
use tracing_subscriber::{EnvFilter, layer::SubscriberExt, util::SubscriberInitExt};

mod api;
mod auth;
mod avatar_cache;
mod cache;
mod db;
mod error;
mod ws;

pub use error::Error;

async fn test_ws() -> impl IntoResponse {
    Html(include_str!("../static/wstest.html"))
}

pub struct AppState {
    pub rooms: Mutex<HashMap<String, RoomState>>,
    pub db: PgPool,
    pub redis: RedisPool,
}

pub type RoomMessage = (Option<usize>, Message);

pub struct RoomState {
    pub users: Mutex<HashMap<String, usize>>,
    pub results: HashMap<usize, (String, [i32; 2])>,
    pub saved: bool,
    pub tx: broadcast::Sender<RoomMessage>,
}

impl RoomState {
    #[allow(clippy::new_without_default)]
    pub fn new() -> Self {
        Self {
            users: Mutex::new(HashMap::new()),
            results: HashMap::new(),
            saved: false,
            tx: broadcast::channel(64).0,
        }
    }
}

// main program entrypoint
#[tokio::main]
async fn main() -> io::Result<()> {
    tracing_subscriber::registry()
        .with(
            EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| format!("{}=info", env!("CARGO_CRATE_NAME")).into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let _ = dotenvy::dotenv();

    let _ = tokio::fs::create_dir(".avatar_cache").await;

    let pool = db::init_db().await;
    db::run_migrations(&pool).await;

    let redis = cache::connect().await;

    let secure = std::env::var("COOKIE_SECURE").is_ok_and(|v| v == "true");

    let session_layer = SessionManagerLayer::new(RedisStore::new(redis.clone()))
        .with_secure(secure)
        .with_same_site(SameSite::Lax)
        .with_expiry(Expiry::OnInactivity(Duration::hours(24)));

    let state = Arc::new(AppState {
        rooms: Mutex::new(HashMap::new()),
        db: pool,
        redis,
    });

    let cors = CorsLayer::new()
        .allow_origin(tower_http::cors::Any)
        .allow_methods(vec![Method::GET]);

    let app = Router::new()
        .route("/test-ws", get(test_ws))
        .route("/ws", get(ws::websocket_handler))
        .nest("/api", api::build_router())
        .fallback_service(ServeDir::new("static"))
        .with_state(state.clone())
        .layer(from_fn_with_state(state, auth::reject_deleted))
        .layer(session_layer)
        .layer(cors)
        .layer(tower_http::trace::TraceLayer::new_for_http());

    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await?;

    info!("server listening on {}", listener.local_addr().unwrap());
    axum::serve(
        listener,
        app.into_make_service_with_connect_info::<std::net::SocketAddr>(),
    )
    .with_graceful_shutdown(shutdown_signal())
    .await
}

async fn shutdown_signal() {
    tracing::debug!("installing ctrl+c handler");
    let ctrl_c = async {
        tokio::signal::ctrl_c()
            .await
            .expect("failed to install Ctrl+C handler");
    };

    tracing::debug!("installing terminate signal handler");
    #[cfg(unix)]
    let terminate = async {
        tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())
            .expect("failed to install signal handler")
            .recv()
            .await;
    };

    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tracing::debug!("polling termination signal");
    tokio::select! {
        _ = ctrl_c => {},
        _ = terminate => {},
    };
    tracing::info!("received stop signal");
}
