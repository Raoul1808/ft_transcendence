use std::time::Duration;

use tower_sessions_redis_store::fred::prelude::*;

pub const MATCHES_KEY: &str = "cache:matches";

pub async fn connect() -> Pool {
    let url = std::env::var("REDIS_URL").unwrap_or_else(|_| "redis://127.0.0.1:6379".to_string());
    let config = Config::from_url(&url).unwrap_or_else(|e| panic!("bad REDIS_URL: {e}"));
    let perf = PerformanceConfig {
        default_command_timeout: Duration::from_secs(2),
        ..Default::default()
    };
    let pool = Pool::new(
        config,
        Some(perf),
        None,
        Some(ReconnectPolicy::default()),
        6,
    )
    .expect("cannot create redis pool");
    let _connection_task = pool.connect();
    pool.wait_for_connect()
        .await
        .expect("cannot connect to redis");
    pool
}

pub async fn get(pool: &Pool, key: &str) -> Option<String> {
    match tokio::time::timeout(
        Duration::from_millis(300),
        pool.get::<Option<String>, _>(key),
    )
    .await
    {
        Ok(Ok(value)) => value,
        Ok(Err(e)) => {
            tracing::warn!("redis get failed: {e}");
            None
        }
        Err(_) => {
            tracing::warn!("redis get timed out");
            None
        }
    }
}

pub async fn set(pool: &Pool, key: &str, value: &str) {
    set_with_ttl(pool, key, value, 30).await
}

pub async fn set_with_ttl(pool: &Pool, key: &str, value: &str, ttl: i64) {
    let fut = pool.set::<(), _, _>(key, value, Some(Expiration::EX(ttl)), None, false);
    match tokio::time::timeout(Duration::from_millis(300), fut).await {
        Ok(Ok(())) => {}
        Ok(Err(e)) => tracing::warn!("redis set failed: {e}"),
        Err(_) => tracing::warn!("redis set timed out"),
    }
}

fn deleted_key(user_id: i64) -> String {
    format!("deleted:{user_id}")
}

pub async fn mark_deleted(pool: &Pool, user_id: i64) {
    let fut = pool.set::<(), _, _>(deleted_key(user_id), "1", None, None, false);
    match tokio::time::timeout(Duration::from_millis(300), fut).await {
        Ok(Ok(())) => {}
        Ok(Err(e)) => tracing::warn!("redis mark_deleted failed: {e}"),
        Err(_) => tracing::warn!("redis mark_deleted timed out"),
    }
}

pub async fn is_deleted(pool: &Pool, user_id: i64) -> bool {
    get(pool, &deleted_key(user_id)).await.is_some()
}

const ONLINE_TTL_SECS: i64 = 30;

fn online_key(user_id: i64) -> String {
    format!("online:{user_id}")
}

pub async fn mark_online(pool: &Pool, user_id: i64) {
    set_with_ttl(pool, &online_key(user_id), "1", ONLINE_TTL_SECS).await
}

pub async fn online_status(pool: &Pool, user_ids: &[i64]) -> Vec<bool> {
    if user_ids.is_empty() {
        return Vec::new();
    }
    let keys: Vec<String> = user_ids.iter().map(|id| online_key(*id)).collect();
    match tokio::time::timeout(
        Duration::from_millis(300),
        pool.mget::<Vec<Option<String>>, _>(keys),
    )
    .await
    {
        Ok(Ok(values)) => values.into_iter().map(|v| v.is_some()).collect(),
        Ok(Err(e)) => {
            tracing::warn!("redis online_status failed: {e}");
            vec![false; user_ids.len()]
        }
        Err(_) => {
            tracing::warn!("redis online_status timed out");
            vec![false; user_ids.len()]
        }
    }
}

pub async fn invalidate(pool: &Pool, key: &str) {
    match tokio::time::timeout(Duration::from_millis(300), pool.del::<(), _>(key)).await {
        Ok(Ok(())) => {}
        Ok(Err(e)) => tracing::warn!("redis del failed: {e}"),
        Err(_) => tracing::warn!("redis del timed out"),
    }
}

pub const INVITE_TTL_SECS: i64 = 60;

pub fn invite_key(from_id: i64, to_id: i64) -> String {
    format!("invite:{from_id}:{to_id}")
}

pub enum InviteCreate {
    Created,
    AlreadyPending,
    Unavailable,
}

pub async fn create_invite(pool: &Pool, from_id: i64, to_id: i64, room: &str) -> InviteCreate {
    let key = invite_key(from_id, to_id);
    let fut = pool.set::<Option<String>, _, _>(
        key,
        room,
        Some(Expiration::EX(INVITE_TTL_SECS)),
        Some(SetOptions::NX),
        false,
    );
    match tokio::time::timeout(Duration::from_millis(300), fut).await {
        Ok(Ok(Some(_))) => InviteCreate::Created,
        Ok(Ok(None)) => InviteCreate::AlreadyPending,
        Ok(Err(e)) => {
            tracing::warn!("redis invite set failed: {e}");
            InviteCreate::Unavailable
        }
        Err(_) => {
            tracing::warn!("redis invite set timed out");
            InviteCreate::Unavailable
        }
    }
}

pub async fn get_invites(pool: &Pool, keys: Vec<String>) -> Vec<Option<String>> {
    let n = keys.len();
    if n == 0 {
        return Vec::new();
    }
    match tokio::time::timeout(
        Duration::from_millis(300),
        pool.mget::<Vec<Option<String>>, _>(keys),
    )
    .await
    {
        Ok(Ok(values)) if values.len() == n => values,
        Ok(Ok(_)) => {
            tracing::warn!("redis mget returned an unexpected length");
            vec![None; n]
        }
        Ok(Err(e)) => {
            tracing::warn!("redis mget failed: {e}");
            vec![None; n]
        }
        Err(_) => {
            tracing::warn!("redis mget timed out");
            vec![None; n]
        }
    }
}

pub async fn delete_invite(pool: &Pool, from_id: i64, to_id: i64) {
    invalidate(pool, &invite_key(from_id, to_id)).await;
}

pub async fn invite_matches(pool: &Pool, from_id: i64, to_id: i64, room: &str) -> bool {
    get(pool, &invite_key(from_id, to_id)).await.as_deref() == Some(room)
}
