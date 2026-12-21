use std::{fmt::Write, sync::Arc, time::Duration};

use axum::{
    body::Body,
    extract::{Path, Query, State},
    response::{IntoResponse, Response},
};
use futures_util::StreamExt;
use serde::Deserialize;
use sha2::{Digest, Sha256};
use tokio_util::codec::{BytesCodec, FramedRead};

use crate::{AppState, avatar_cache, db};

#[derive(Deserialize)]
pub struct Size {
    #[serde(alias = "s")]
    size: u16,
}

pub async fn get_gravatar(
    State(state): State<Arc<AppState>>,
    Path(username): Path<String>,
    Query(size): Query<Size>,
) -> Result<Response, crate::Error> {
    tracing::info!(
        "requested avatar size {}x{} for {username}",
        size.size,
        size.size
    );
    let user = db::find_account_by_username(&state.db, &username)
        .await?
        .ok_or(crate::Error::NotFound)?;
    if !user.use_gravatar {
        // TODO: maybe change error
        return Err(crate::Error::NotFound);
    }
    let Size { size } = size;
    let resource_name = format!("avatar_{username}_{size}");
    if !avatar_cache::is_resource_valid(&resource_name, Duration::from_hours(2)).await? {
        tracing::info!("caching avatar");
        let gravatar_url = {
            let digest = Sha256::digest(user.email.as_bytes());
            let str = digest.into_iter().fold(String::new(), |mut acc, b| {
                let _ = write!(acc, "{b:02x}");
                acc
            });
            format!("https://gravatar.com/avatar/{str}?s={size}&d=404")
        };
        avatar_cache::download_and_cache_avatar(&resource_name, &gravatar_url).await?;
    }
    tracing::info!("returning avatar");
    let resource = avatar_cache::get_avatar_from_cache(&resource_name).await?;
    let stream = FramedRead::new(resource, BytesCodec::new()).map(|r| r.map(|b| b.freeze()));
    Ok(Body::from_stream(stream).into_response())
}
