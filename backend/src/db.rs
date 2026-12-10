use serde::Serialize;
use sqlx::{
    FromRow, PgConnection, PgPool,
    postgres::{PgConnectOptions, PgPoolOptions},
};

fn env(name: &str) -> String {
    std::env::var(name).unwrap_or_else(|_| panic!("{name} not set"))
}

pub async fn init_db() -> PgPool {
    let pass_file = std::env::var("DB_PASSWORD_FILE")
        .unwrap_or_else(|_| "/run/secrets/postgres_pass".to_string());
    let password = std::fs::read_to_string(&pass_file)
        .unwrap_or_else(|e| panic!("cannot read {pass_file}: {e}"));

    let options = PgConnectOptions::new()
        .host(&env("DB_HOST"))
        .username(&env("DB_USER"))
        .database(&env("DB_NAME"))
        .password(password.trim());

    PgPoolOptions::new()
        .max_connections(5)
        .connect_with(options)
        .await
        .expect("cannot connect to postgres")
}

pub async fn run_migrations(pool: &PgPool) {
    sqlx::migrate!("./migrations")
        .run(pool)
        .await
        .expect("cannot run migrations");
}

async fn upsert_player(conn: &mut PgConnection, username: &str) -> Result<i64, sqlx::Error> {
    let (id,): (i64,) = sqlx::query_as(
        "INSERT INTO players (username) VALUES ($1)
         ON CONFLICT (username) DO UPDATE SET username = EXCLUDED.username
         RETURNING id",
    )
    .bind(username)
    .fetch_one(conn)
    .await?;
    Ok(id)
}

#[derive(sqlx::FromRow)]
pub struct AccountRow {
    pub id: i64,
    pub username: String,
    pub email: String,
    pub password_hash: Option<String>,
    pub intra_42_id: Option<i32>,
    pub totp_secret: Option<String>,
}

pub async fn create_account_with_password(
    pool: &PgPool,
    username: &str,
    email: &str,
    password_hash: &str,
) -> Result<Option<i64>, sqlx::Error> {
    let row: Option<(i64,)> = sqlx::query_as(
        "INSERT INTO players (username, email, password_hash) VALUES ($1, $2, $3)
         ON CONFLICT DO NOTHING
         RETURNING id",
    )
    .bind(username)
    .bind(email)
    .bind(password_hash)
    .fetch_optional(pool)
    .await?;
    Ok(row.map(|(id,)| id))
}

pub async fn create_account_with_intra_id(
    pool: &PgPool,
    username: &str,
    email: &str,
    intra_42_id: i32,
) -> Result<Option<i64>, sqlx::Error> {
    let row: Option<(i64,)> = sqlx::query_as(
        "INSERT INTO players (username, email, intra_42_id) VALUES ($1, $2, $3)
        ON CONFLICT DO NOTHING
        RETURNING id",
    )
    .bind(username)
    .bind(email)
    .bind(intra_42_id)
    .fetch_optional(pool)
    .await?;
    Ok(row.map(|(id,)| id))
}

pub async fn find_account_by_id(pool: &PgPool, id: i64) -> Result<Option<AccountRow>, sqlx::Error> {
    sqlx::query_as("SELECT * FROM players WHERE id = $1")
        .bind(id)
        .fetch_optional(pool)
        .await
}

pub fn is_unique_violation(e: &sqlx::Error) -> bool {
    matches!(e, sqlx::Error::Database(db) if db.code().as_deref() == Some("23505"))
}

pub async fn rename_player(
    pool: &PgPool,
    user_id: i64,
    new_username: &str,
) -> Result<bool, sqlx::Error> {
    let res = sqlx::query("UPDATE players SET username = $2 WHERE id = $1")
        .bind(user_id)
        .bind(new_username)
        .execute(pool)
        .await?;
    Ok(res.rows_affected() == 1)
}

pub async fn find_account_by_username(
    pool: &PgPool,
    username: &str,
) -> Result<Option<AccountRow>, sqlx::Error> {
    sqlx::query_as("SELECT * FROM players WHERE username = $1")
        .bind(username)
        .fetch_optional(pool)
        .await
}

pub async fn find_account_by_email(
    pool: &PgPool,
    email: &str,
) -> Result<Option<AccountRow>, sqlx::Error> {
    sqlx::query_as("SELECT * FROM players WHERE email = $1")
        .bind(email)
        .fetch_optional(pool)
        .await
}

pub async fn link_intra_id(
    pool: &PgPool,
    user_id: i64,
    intra_42_id: i32,
) -> Result<bool, sqlx::Error> {
    let res =
        sqlx::query("UPDATE players SET intra_42_id = $2 WHERE id = $1 AND intra_42_id IS NULL")
            .bind(user_id)
            .bind(intra_42_id)
            .execute(pool)
            .await?;
    Ok(res.rows_affected() == 1)
}

pub async fn find_account_by_intra_id(
    pool: &PgPool,
    intra_42_id: i32,
) -> Result<Option<AccountRow>, sqlx::Error> {
    sqlx::query_as("SELECT * FROM players WHERE intra_42_id = $1")
        .bind(intra_42_id)
        .fetch_optional(pool)
        .await
}

pub async fn insert_totp_secret(
    pool: &PgPool,
    user_id: i64,
    totp_secret: &str,
) -> Result<(), sqlx::Error> {
    sqlx::query("UPDATE players SET totp_secret = $2 WHERE id = $1")
        .bind(user_id)
        .bind(totp_secret)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn remove_totp_secret(pool: &PgPool, user_id: i64) -> Result<(), sqlx::Error> {
    sqlx::query("UPDATE players SET totp_secret = NULL WHERE id = $1")
        .bind(user_id)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn save_match(
    pool: &PgPool,
    player1: &str,
    player2: &str,
    score1: i32,
    score2: i32,
) -> Result<i64, sqlx::Error> {
    let mut tx = pool.begin().await?;

    let id1 = upsert_player(&mut tx, player1).await?;
    let id2 = upsert_player(&mut tx, player2).await?;

    let (match_id,): (i64,) = sqlx::query_as(
        "INSERT INTO matches (player1_id, player2_id, score1, score2)
         VALUES ($1, $2, $3, $4)
         RETURNING id",
    )
    .bind(id1)
    .bind(id2)
    .bind(score1)
    .bind(score2)
    .fetch_one(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok(match_id)
}

#[derive(FromRow, Serialize)]
pub struct MatchRow {
    pub id: i64,
    pub player1: String,
    pub player2: String,
    pub score1: i32,
    pub score2: i32,
    pub played_at: String,
}

pub async fn list_matches(pool: &PgPool) -> Result<Vec<MatchRow>, sqlx::Error> {
    sqlx::query_as(
        "SELECT m.id, p1.username AS player1, p2.username AS player2,
                m.score1, m.score2, m.played_at::text AS played_at
         FROM matches m
         JOIN players p1 ON p1.id = m.player1_id
         JOIN players p2 ON p2.id = m.player2_id
         ORDER BY m.id DESC
         LIMIT 50",
    )
    .fetch_all(pool)
    .await
}
