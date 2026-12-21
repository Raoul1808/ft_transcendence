use std::{
    io::ErrorKind,
    path::Path,
    time::{Duration, SystemTime},
};

use thiserror::Error;

#[derive(Debug, Error)]
pub enum AvatarCacheError {
    #[error("resource not found")]
    NotFound,

    #[error("io error")]
    Io(#[from] std::io::Error),

    #[error("gravatar returned an invalid response")]
    GravatarInvalidResponse,

    #[error("reqwest error")]
    Reqwest(#[from] reqwest::Error),

    #[error("tokio task join error")]
    TokioTaskJoin(#[from] tokio::task::JoinError),

    #[error("image error")]
    Image(#[from] image::ImageError),
}

pub async fn is_resource_valid(
    resource_name: &str,
    expiry: Duration,
) -> Result<bool, AvatarCacheError> {
    let file = match tokio::fs::File::open(Path::new(".avatar_cache").join(resource_name)).await {
        Ok(f) => f,
        Err(e) if e.kind() == ErrorKind::NotFound => return Ok(false),
        Err(e) => return Err(e.into()),
    };
    let metadata = file.metadata().await?;

    let time = metadata.modified()?;
    Ok(time
        .duration_since(SystemTime::now())
        .is_ok_and(|t| t < expiry))
}

pub async fn download_and_cache_avatar(
    resource_name: &str,
    url: &str,
) -> Result<(), AvatarCacheError> {
    let res = reqwest::get(url).await?;
    // TODO: handle more error codes!!
    if res.status() == reqwest::StatusCode::NOT_FOUND {
        return Err(AvatarCacheError::NotFound);
    }

    let header = res
        .headers()
        .get(reqwest::header::CONTENT_TYPE)
        .ok_or(AvatarCacheError::GravatarInvalidResponse)?;
    let mime_type = header
        .to_str()
        .map_err(|_| AvatarCacheError::GravatarInvalidResponse)?
        .to_string();

    let img_bytes = res.bytes().await?.to_vec();

    let img_bytes = if mime_type == "image/webp" {
        img_bytes
    } else {
        tokio::task::spawn_blocking(move || -> Result<Vec<u8>, AvatarCacheError> {
            let img = image::load(
                std::io::Cursor::new(img_bytes.as_slice()),
                image::ImageFormat::from_mime_type(mime_type)
                    .ok_or(AvatarCacheError::GravatarInvalidResponse)?,
            )?;
            let mut bytes = std::io::Cursor::new(vec![]);
            img.write_to(&mut bytes, image::ImageFormat::WebP)?;
            Ok(bytes.into_inner())
        })
        .await??
    };

    let path = Path::new(".avatar_cache").join(resource_name);
    tokio::fs::write(path, img_bytes).await?;

    Ok(())
}

pub async fn get_avatar_from_cache(
    resource_name: &str,
) -> Result<tokio::fs::File, AvatarCacheError> {
    let file = tokio::fs::File::open(Path::new(".avatar_cache").join(resource_name)).await?;
    Ok(file)
}
