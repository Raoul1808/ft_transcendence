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

async fn player_id(conn: &mut PgConnection, username: &str) -> Result<i64, sqlx::Error> {
    let (id,): (i64,) = sqlx::query_as("SELECT id FROM players WHERE username = $1")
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
    pub use_gravatar: bool,
    pub avatar: i32,
    pub banner: i32,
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

pub async fn count_matches_for(pool: &PgPool, player_id: i64) -> Result<i64, sqlx::Error> {
    let (count,): (i64,) =
        sqlx::query_as("SELECT COUNT(*) FROM matches WHERE player1_id = $1 OR player2_id = $1")
            .bind(player_id)
            .fetch_one(pool)
            .await?;
    Ok(count)
}

pub async fn list_matches_for(
    pool: &PgPool,
    player_id: i64,
    limit: i64,
    offset: i64,
) -> Result<Vec<MatchRow>, sqlx::Error> {
    sqlx::query_as(
        "SELECT m.id, p1.username AS player1, p2.username AS player2,
                m.score1, m.score2, m.played_at::text AS played_at
         FROM matches m
         JOIN players p1 ON p1.id = m.player1_id
         JOIN players p2 ON p2.id = m.player2_id
         WHERE m.player1_id = $1 OR m.player2_id = $1
         ORDER BY m.id DESC
         LIMIT $2 OFFSET $3",
    )
    .bind(player_id)
    .bind(limit)
    .bind(offset)
    .fetch_all(pool)
    .await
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

pub async fn delete_player(pool: &PgPool, user_id: i64) -> Result<bool, sqlx::Error> {
    let mut tx = pool.begin().await?;
    sqlx::query("DELETE FROM friendships WHERE requester_id = $1 OR addressee_id = $1")
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
    let res = sqlx::query(
        "UPDATE players
         SET username = 'deleted_user_' || id,
             email = 'deleted.' || id || '@wizarena.com',
             password_hash = NULL,
             intra_42_id = NULL,
             totp_secret = NULL,
             use_gravatar = false,
             avatar = 1,
             banner = 1
         WHERE id = $1",
    )
    .bind(user_id)
    .execute(&mut *tx)
    .await?;
    tx.commit().await?;
    Ok(res.rows_affected() == 1)
}

pub async fn update_password_hash(
    pool: &PgPool,
    user_id: i64,
    password_hash: &str,
) -> Result<bool, sqlx::Error> {
    let res = sqlx::query("UPDATE players SET password_hash = $2 WHERE id = $1")
        .bind(user_id)
        .bind(password_hash)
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

pub async fn set_use_gravatar(
    pool: &PgPool,
    user_id: i64,
    use_gravatar: bool,
) -> Result<(), sqlx::Error> {
    sqlx::query(
        "UPDATE players
         SET use_gravatar = $2,
             avatar = CASE WHEN $2 THEN 0 WHEN avatar = 0 THEN 1 ELSE avatar END
         WHERE id = $1",
    )
    .bind(user_id)
    .bind(use_gravatar)
    .execute(pool)
    .await?;
    Ok(())
}

pub async fn set_appearance(
    pool: &PgPool,
    user_id: i64,
    avatar: Option<i32>,
    banner: Option<i32>,
) -> Result<bool, sqlx::Error> {
    let res = sqlx::query(
        "UPDATE players
         SET avatar = COALESCE($2, avatar),
             banner = COALESCE($3, banner),
             use_gravatar = (COALESCE($2, avatar) = 0)
         WHERE id = $1",
    )
    .bind(user_id)
    .bind(avatar)
    .bind(banner)
    .execute(pool)
    .await?;
    Ok(res.rows_affected() == 1)
}

pub async fn save_match(
    pool: &PgPool,
    player1: &str,
    player2: &str,
    score1: i32,
    score2: i32,
) -> Result<i64, sqlx::Error> {
    let mut tx = pool.begin().await?;

    let id1 = player_id(&mut tx, player1).await?;
    let id2 = player_id(&mut tx, player2).await?;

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

#[derive(FromRow, Serialize)]
pub struct FriendRow {
    pub id: i64,
    pub username: String,
    pub avatar: i32,
    pub banner: i32,
}

pub async fn find_player_id(pool: &PgPool, username: &str) -> Result<Option<i64>, sqlx::Error> {
    let row: Option<(i64,)> = sqlx::query_as("SELECT id FROM players WHERE username = $1")
        .bind(username)
        .fetch_optional(pool)
        .await?;
    Ok(row.map(|(id,)| id))
}

pub enum RequestOutcome {
    Sent,
    Accepted,
    AlreadyExists,
}

pub async fn send_friend_request(
    pool: &PgPool,
    me: i64,
    other: i64,
) -> Result<RequestOutcome, sqlx::Error> {
    let mut tx = pool.begin().await?;

    let accepted = sqlx::query(
        "UPDATE friendships SET status = 'accepted'
         WHERE requester_id = $2 AND addressee_id = $1 AND status = 'pending'",
    )
    .bind(me)
    .bind(other)
    .execute(&mut *tx)
    .await?;
    if accepted.rows_affected() == 1 {
        tx.commit().await?;
        return Ok(RequestOutcome::Accepted);
    }

    let inserted: Option<(i64,)> = sqlx::query_as(
        "INSERT INTO friendships (requester_id, addressee_id) VALUES ($1, $2)
         ON CONFLICT DO NOTHING
         RETURNING requester_id",
    )
    .bind(me)
    .bind(other)
    .fetch_optional(&mut *tx)
    .await?;
    tx.commit().await?;

    Ok(match inserted {
        Some(_) => RequestOutcome::Sent,
        None => RequestOutcome::AlreadyExists,
    })
}

pub async fn accept_friend_request(
    pool: &PgPool,
    me: i64,
    other: i64,
) -> Result<bool, sqlx::Error> {
    let res = sqlx::query(
        "UPDATE friendships SET status = 'accepted'
         WHERE requester_id = $2 AND addressee_id = $1 AND status = 'pending'",
    )
    .bind(me)
    .bind(other)
    .execute(pool)
    .await?;
    Ok(res.rows_affected() == 1)
}

pub async fn remove_friendship(pool: &PgPool, me: i64, other: i64) -> Result<bool, sqlx::Error> {
    let res = sqlx::query(
        "DELETE FROM friendships
         WHERE (requester_id = $1 AND addressee_id = $2)
            OR (requester_id = $2 AND addressee_id = $1)",
    )
    .bind(me)
    .bind(other)
    .execute(pool)
    .await?;
    Ok(res.rows_affected() > 0)
}

pub async fn list_friends(pool: &PgPool, me: i64) -> Result<Vec<FriendRow>, sqlx::Error> {
    sqlx::query_as(
        "SELECT p.id, p.username, p.avatar, p.banner
         FROM friendships f
         JOIN players p
           ON p.id = CASE WHEN f.requester_id = $1 THEN f.addressee_id ELSE f.requester_id END
         WHERE f.status = 'accepted' AND (f.requester_id = $1 OR f.addressee_id = $1)
         ORDER BY p.username",
    )
    .bind(me)
    .fetch_all(pool)
    .await
}

pub async fn list_incoming_requests(pool: &PgPool, me: i64) -> Result<Vec<FriendRow>, sqlx::Error> {
    sqlx::query_as(
        "SELECT p.id, p.username, p.avatar, p.banner
         FROM friendships f
         JOIN players p ON p.id = f.requester_id
         WHERE f.addressee_id = $1 AND f.status = 'pending'
         ORDER BY f.created_at",
    )
    .bind(me)
    .fetch_all(pool)
    .await
}

pub async fn list_sent_requests(pool: &PgPool, me: i64) -> Result<Vec<FriendRow>, sqlx::Error> {
    sqlx::query_as(
        "SELECT p.id, p.username, p.avatar, p.banner
         FROM friendships f
         JOIN players p ON p.id = f.addressee_id
         WHERE f.requester_id = $1 AND f.status = 'pending'
         ORDER BY f.created_at",
    )
    .bind(me)
    .fetch_all(pool)
    .await
}

pub async fn find_friend_by_name(
    pool: &PgPool,
    me: i64,
    username: &str,
) -> Result<Option<i64>, sqlx::Error> {
    let row: Option<(i64,)> = sqlx::query_as(
        "SELECT p.id
         FROM players p
         JOIN friendships f
           ON f.status = 'accepted'
          AND LEAST(f.requester_id, f.addressee_id) = LEAST($1, p.id)
          AND GREATEST(f.requester_id, f.addressee_id) = GREATEST($1, p.id)
         WHERE p.username = $2 AND p.id <> $1",
    )
    .bind(me)
    .bind(username)
    .fetch_optional(pool)
    .await?;
    Ok(row.map(|(id,)| id))
}
