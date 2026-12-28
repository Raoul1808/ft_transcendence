use std::{
    io::ErrorKind,
    path::{Path, PathBuf},
    sync::OnceLock,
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

fn client() -> &'static reqwest::Client {
    static CLIENT: OnceLock<reqwest::Client> = OnceLock::new();
    CLIENT.get_or_init(|| {
        reqwest::Client::builder()
            .timeout(Duration::from_secs(5))
            .build()
            .expect("failed to build http client")
    })
}

fn resource_path(resource_name: &str) -> Result<PathBuf, AvatarCacheError> {
    if resource_name.is_empty()
        || !resource_name
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '_')
    {
        return Err(AvatarCacheError::NotFound);
    }
    Ok(Path::new(".avatar_cache").join(resource_name))
}

pub async fn is_resource_valid(
    resource_name: &str,
    expiry: Duration,
) -> Result<bool, AvatarCacheError> {
    let metadata = match tokio::fs::metadata(resource_path(resource_name)?).await {
        Ok(m) => m,
        Err(e) if e.kind() == ErrorKind::NotFound => return Ok(false),
        Err(e) => return Err(e.into()),
    };
    let age = SystemTime::now()
        .duration_since(metadata.modified()?)
        .unwrap_or_default();
    Ok(age < expiry)
}

pub async fn download_and_cache_avatar(
    resource_name: &str,
    url: &str,
) -> Result<(), AvatarCacheError> {
    let path = resource_path(resource_name)?;

    let res = client().get(url).send().await?;
    if res.status() == reqwest::StatusCode::NOT_FOUND {
        return Err(AvatarCacheError::NotFound);
    }
    let res = res.error_for_status()?;

    let header = res
        .headers()
        .get(reqwest::header::CONTENT_TYPE)
        .ok_or(AvatarCacheError::GravatarInvalidResponse)?;
    let mime_type = header
        .to_str()
        .map_err(|_| AvatarCacheError::GravatarInvalidResponse)?
        .split(';')
        .next()
        .unwrap_or_default()
        .trim()
        .to_ascii_lowercase();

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

    tokio::fs::write(path, img_bytes).await?;

    Ok(())
}

pub async fn get_avatar_from_cache(
    resource_name: &str,
) -> Result<tokio::fs::File, AvatarCacheError> {
    match tokio::fs::File::open(resource_path(resource_name)?).await {
        Ok(f) => Ok(f),
        Err(e) if e.kind() == ErrorKind::NotFound => Err(AvatarCacheError::NotFound),
        Err(e) => Err(e.into()),
    }
}
