use std::sync::Arc;

use axum::{http::StatusCode, response::IntoResponse};
use thiserror::Error;

use crate::avatar_cache::AvatarCacheError;

#[derive(Debug, Error)]
pub enum Error {
    #[error("resource not found")]
    NotFound,

    #[error("username must be between 1 and 32 characters")]
    InvalidUsernameLength,

    #[error("password must be between 8 and 128 characters")]
    InvalidPasswordLength,

    #[error("invalid e-mail address")]
    InvalidEmail,

    #[error("invalid avatar or banner")]
    InvalidAppearance,

    #[error("unauthorized")]
    Unauthorized,

    #[error("database error")]
    Sqlx(sqlx::Error),

    #[error("argon2 password hash error")]
    Argon2PasswordHash(#[from] argon2::password_hash::Error),

    #[error("tokio join error")]
    TokioJoin(#[from] tokio::task::JoinError),

    #[error("tower session error")]
    Session(#[from] tower_sessions::session::Error),

    #[error("reqwest error")]
    Reqwest(#[from] reqwest::Error),

    #[error("invalid input")]
    InvalidInput,

    #[error("no access token")]
    NoAccessToken,

    #[error("no associated password")]
    NoPassword,

    #[error("no associated 42 profile")]
    No42Profile,

    #[error("you cannot do that to yourself")]
    SelfTarget,

    #[error("already friends or request already pending")]
    FriendshipExists,

    #[error("an invite is already pending")]
    InvitePending,

    #[error("cache unavailable")]
    CacheUnavailable,

    #[error("username or email already taken")]
    UsernameOrEmailTaken,

    #[error("wrong password")]
    WrongPassword,

    #[error("this 42 account is linked to another player")]
    IntraTaken,

    #[error("this account is already linked to a 42 account")]
    AlreadyLinked,

    #[error("totp already set up for this account")]
    TotpAlreadySetup,

    #[error("totp not set up for this account")]
    TotpNotSetup,

    #[error("invalid totp code")]
    InvalidTotpCode,

    #[error("totp error")]
    Totp(#[from] totp_rs::TotpError),

    #[error("totp setup expired")]
    TotpExpired,

    #[error("avatar cache error: {0}")]
    AvatarCache(#[from] AvatarCacheError),
}

impl Error {
    pub fn status_code(&self) -> StatusCode {
        match self {
            Self::NotFound => StatusCode::NOT_FOUND,
            Self::FriendshipExists | Self::InvitePending => StatusCode::CONFLICT,
            Self::CacheUnavailable => StatusCode::SERVICE_UNAVAILABLE,
            Self::InvalidUsernameLength
            | Self::InvalidPasswordLength
            | Self::InvalidEmail
            | Self::InvalidAppearance
            | Self::SelfTarget
            | Self::InvalidInput
            | Self::InvalidTotpCode => StatusCode::BAD_REQUEST,
            Self::Unauthorized | Self::NoPassword | Self::No42Profile | Self::NoAccessToken => {
                StatusCode::UNAUTHORIZED
            }
            Self::Reqwest(_) => StatusCode::BAD_GATEWAY,
            Self::Session(_) => StatusCode::SERVICE_UNAVAILABLE,
            Self::UsernameOrEmailTaken
            | Self::IntraTaken
            | Self::AlreadyLinked
            | Self::TotpAlreadySetup
            | Self::TotpNotSetup => StatusCode::CONFLICT,
            Self::WrongPassword => StatusCode::FORBIDDEN,
            Self::TotpExpired => StatusCode::FAILED_DEPENDENCY,
            Self::AvatarCache(e) => match e {
                AvatarCacheError::NotFound => StatusCode::NOT_FOUND,
                AvatarCacheError::GravatarInvalidResponse | AvatarCacheError::Reqwest(_) => {
                    StatusCode::BAD_GATEWAY
                }
                _ => StatusCode::INTERNAL_SERVER_ERROR,
            },
            _ => StatusCode::INTERNAL_SERVER_ERROR,
        }
    }
}

impl IntoResponse for Error {
    fn into_response(self) -> axum::response::Response {
        let status = self.status_code();
        if status.is_server_error() {
            tracing::error!("{}", self.to_string());
        } else {
            tracing::debug!("{status}: {}", self.to_string());
        }
        match &self {
            Self::Sqlx(e) => {
                tracing::error!("{e}");
            }
            Self::Argon2PasswordHash(e) => {
                tracing::error!("{e}");
            }
            Self::TokioJoin(e) => {
                tracing::error!("{e}");
            }
            Self::Session(e) => {
                tracing::error!("{e}");
            }
            Self::Reqwest(e) => {
                tracing::error!("{e}");
            }
            Self::Totp(e) => {
                tracing::error!("{e}");
            }
            Self::AvatarCache(e) => {
                tracing::error!("{e}");
                tracing::debug!("{e:?}");
            }
            _ => {}
        };
        let mut response = (status, self.to_string()).into_response();
        response.extensions_mut().insert(Arc::new(self));
        response
    }
}

impl From<sqlx::Error> for Error {
    fn from(value: sqlx::Error) -> Self {
        match value {
            sqlx::Error::RowNotFound => Self::NotFound,
            sqlx::Error::Database(ref db)
                if matches!(db.code().as_deref(), Some("22021" | "22001" | "22003")) =>
            {
                Self::InvalidInput
            }
            _ => Self::Sqlx(value),
        }
    }
}
