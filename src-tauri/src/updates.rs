use crate::{
    AppState,
    models::{self, ENGINE, Pack},
};
use serde::{Deserialize, Serialize};
use sha1::Sha1;
use sha2::{Digest, Sha256};
use std::{
    fs,
    io::Read,
    path::{Path, PathBuf},
    time::{Duration, Instant},
};
use tauri::{AppHandle, Manager};

const HOUR: Duration = Duration::from_secs(3600);

#[derive(Deserialize)]
struct Tree {
    sha: String,
    tree: Vec<Blob>,
}

#[derive(Deserialize)]
struct Blob {
    path: String,
    sha: String,
    size: Option<usize>,
}

#[derive(Serialize, Deserialize)]
struct Version {
    oid: String,
    hash: String,
    bytes: usize,
}

fn hex(value: &str, n: usize) -> bool {
    value.len() == n && value.bytes().all(|b| b.is_ascii_hexdigit())
}

fn pointer(dir: &Path, pack: &Pack) -> PathBuf {
    dir.join(format!("{}.json", pack.hash))
}

pub fn active(dir: &Path, pack: &Pack) -> Pack {
    let read = || -> Option<Pack> {
        let data = fs::read(pointer(dir, pack)).ok()?;
        let v: Version = serde_json::from_slice(&data).ok()?;
        if !hex(&v.hash, 64)
            || !hex(&v.oid, 40)
            || dir.join(&v.hash).metadata().ok()?.len() != v.bytes as u64
        {
            return None;
        }
        Some(Pack {
            hash: v.hash,
            bytes: v.bytes,
            oid: v.oid,
            bundled: false,
            ..pack.clone()
        })
    };
    read().unwrap_or_else(|| pack.clone())
}

fn fetch_tree() -> Result<Tree, &'static str> {
    let agent: ureq::Agent = ureq::Agent::config_builder()
        .timeout_global(Some(Duration::from_secs(30)))
        .build()
        .into();
    let mut response = agent
        .get("https://api.github.com/repos/dkaraush/tinyasr/git/trees/HEAD?recursive=1")
        .header(
            "User-Agent",
            concat!("TinyVoice/", env!("CARGO_PKG_VERSION")),
        )
        .call()
        .map_err(|_| "networkError")?;
    let mut data = Vec::new();
    response
        .body_mut()
        .as_reader()
        .take(2 * 1024 * 1024)
        .read_to_end(&mut data)
        .map_err(|_| "networkError")?;
    let tree: Tree = serde_json::from_slice(&data).map_err(|_| "networkError")?;
    if !hex(&tree.sha, 40) {
        return Err("modelError");
    }
    Ok(tree)
}

fn changed<'a>(tree: &'a Tree, pack: &Pack) -> Option<(&'a str, usize)> {
    let path = format!("models/{}", pack.file);
    let blob = tree.tree.iter().find(|b| b.path == path)?;
    let size = blob.size?;
    (hex(&blob.sha, 40) && blob.sha != pack.oid && (100_000..=96_000_000).contains(&size))
        .then_some((&blob.sha, size))
}

fn enabled(app: &AppHandle) -> bool {
    app.state::<AppState>().prefs.lock().unwrap().updates
}

fn verified(bytes: &[u8], oid: &str) -> Result<Version, &'static str> {
    let mut git = Sha1::new();
    git.update(format!("blob {}\0", bytes.len()));
    git.update(bytes);
    if format!("{:x}", git.finalize()) != oid {
        return Err("modelError");
    }
    Ok(Version {
        oid: oid.into(),
        hash: format!("{:x}", Sha256::digest(bytes)),
        bytes: bytes.len(),
    })
}

fn promote(
    dir: &Path,
    base: &Pack,
    current: &Pack,
    version: &Version,
    data: &[u8],
) -> std::io::Result<()> {
    let path = pointer(dir, base);
    let temp = path.with_extension("part");
    fs::create_dir_all(dir)?;
    let dest = dir.join(&version.hash);
    if !dest.is_file() {
        fs::write(&temp, data)?;
        fs::rename(&temp, dest)?;
    }
    fs::write(&temp, serde_json::to_vec(version)?)?;
    fs::rename(temp, path)?;
    if current.hash != base.hash && current.hash != version.hash {
        let _ = fs::remove_file(dir.join(&current.hash));
    }
    Ok(())
}

fn check(app: &AppHandle) -> Result<(), &'static str> {
    let tree = fetch_tree()?;
    let dir = models::directory(app);
    for base in &ENGINE.packs {
        if !enabled(app) {
            break;
        }
        let current = active(&dir, base);
        if !current.path(app).is_file() {
            continue;
        }
        let Some((oid, size)) = changed(&tree, &current) else {
            continue;
        };
        let bytes = models::fetch(&tree.sha, &base.file, size, |_| enabled(app))?;
        let version = verified(&bytes, oid)?;
        let raw = models::inflate(&bytes)?;
        let compatible = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
            models::compatible(app, base, &raw)
        }))
        .unwrap_or(false);
        if !compatible {
            continue;
        }
        let state = app.state::<AppState>();
        let prefs = state.prefs.lock().unwrap();
        if !prefs.updates {
            break;
        }
        if !current.path(app).is_file() || active(&dir, base).hash != current.hash {
            continue;
        }
        promote(&dir, base, &current, &version, &bytes).map_err(|_| "saveError")?;
    }
    Ok(())
}

pub fn run(app: AppHandle) {
    let mut first = true;
    loop {
        let start = Instant::now();
        if !first {
            crate::releases::check(&app, false);
        }
        first = false;
        if enabled(&app) && check(&app).is_err() && enabled(&app) {
            eprintln!("Model update check failed. Keeping local models.");
        }
        std::thread::sleep(HOUR.saturating_sub(start.elapsed()));
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn rejects_changed_bytes_and_mismatched_names() {
        let en = models::pack("en").unwrap();
        assert!(verified(b"corrupt", &en.oid).is_err());
        let mut entry = Tree {
            sha: ENGINE.revision.clone(),
            tree: vec![Blob {
                path: "models/other".into(),
                sha: "a".repeat(40),
                size: Some(en.bytes),
            }],
        };
        assert!(changed(&entry, en).is_none());
        entry.tree[0].path = format!("models/{}", en.file);
        assert!(changed(&entry, en).is_some());
        entry.tree[0].sha = en.oid.clone();
        assert!(changed(&entry, en).is_none());
    }

    #[test]
    fn promotion_keeps_the_baseline() {
        let base = models::pack("en").unwrap();
        let dir = std::env::temp_dir().join(format!("tv-update-{}", std::process::id()));
        let v = Version {
            oid: "c".repeat(40),
            hash: "b".repeat(64),
            bytes: 4,
        };
        promote(&dir, base, base, &v, b"test").unwrap();
        assert_eq!(active(&dir, base).hash, v.hash);
        fs::remove_file(dir.join(&v.hash)).unwrap();
        assert_eq!(active(&dir, base).hash, base.hash);
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    #[ignore]
    fn upstream_catalog() {
        let tree = fetch_tree().unwrap();
        for p in &ENGINE.packs {
            assert!(
                tree.tree
                    .iter()
                    .any(|b| b.path == format!("models/{}", p.file))
            );
        }
        println!(
            "{} packs changed",
            ENGINE
                .packs
                .iter()
                .filter(|p| changed(&tree, p).is_some())
                .count()
        );
    }
}
