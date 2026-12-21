use std::sync::Arc;

use axum::{
    Json,
    extract::{Path, Query, State},
    http::{StatusCode, header},
    response::IntoResponse,
};
use serde::{Deserialize, Serialize};

use crate::{
    AppState, cache,
    db::{self, MatchRow},
};

pub async fn matches(State(state): State<Arc<AppState>>) -> Result<impl IntoResponse, StatusCode> {
    if let Some(json) = cache::get(&state.redis, cache::MATCHES_KEY).await {
        tracing::debug!("matches: cache hit");
        return Ok(([(header::CONTENT_TYPE, "application/json")], json));
    }

    let rows = db::list_matches(&state.db).await.map_err(|e| {
        tracing::error!("list_matches: {e}");
        StatusCode::INTERNAL_SERVER_ERROR
    })?;
    let json = serde_json::to_string(&rows).map_err(|e| {
        tracing::error!("serialize matches: {e}");
        StatusCode::INTERNAL_SERVER_ERROR
    })?;

    cache::set(&state.redis, cache::MATCHES_KEY, &json).await;
    Ok(([(header::CONTENT_TYPE, "application/json")], json))
}

#[derive(Deserialize)]
pub struct Page {
    limit: Option<i64>,
    offset: Option<i64>,
}

#[derive(Serialize)]
pub struct UserMatch {
    #[serde(flatten)]
    row: MatchRow,
    opponent: String,
    result: &'static str,
}

#[derive(Serialize)]
pub struct UserMatches {
    total: i64,
    matches: Vec<UserMatch>,
}

pub async fn user_matches(
    State(state): State<Arc<AppState>>,
    Path(username): Path<String>,
    Query(page): Query<Page>,
) -> Result<Json<UserMatches>, crate::Error> {
    let username = username.trim().to_owned();
    let player_id = db::find_player_id(&state.db, &username)
        .await?
        .ok_or(crate::Error::NotFound)?;
    let limit = page.limit.unwrap_or(20).clamp(1, 100);
    let offset = page.offset.unwrap_or(0).max(0);

    let total = db::count_matches_for(&state.db, player_id).await?;
    let rows = db::list_matches_for(&state.db, player_id, limit, offset).await?;

    let matches = rows
        .into_iter()
        .map(|row| {
            let (mine, theirs, opponent) = if row.player1 == username {
                (row.score1, row.score2, row.player2.clone())
            } else {
                (row.score2, row.score1, row.player1.clone())
            };
            let result = match mine.cmp(&theirs) {
                std::cmp::Ordering::Greater => "win",
                std::cmp::Ordering::Less => "loss",
                std::cmp::Ordering::Equal => "draw",
            };
            UserMatch {
                row,
                opponent,
                result,
            }
        })
        .collect();

    Ok(Json(UserMatches { total, matches }))
}
