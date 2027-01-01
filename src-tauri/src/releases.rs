use crate::{AppState, PORTABLE};
use serde::Serialize;
use std::{fs, path::Path, time::Duration};
use tauri::{AppHandle, Emitter, Manager, WebviewWindow, async_runtime, utils::config::BundleType};
use tauri_plugin_updater::{Update, UpdaterExt};
use tokio::task::AbortHandle;

#[derive(Default)]
enum Launch {
    Waiting,
    Fetching(AbortHandle),
    Skipped,
    Installing,
    #[default]
    Ready,
}

#[derive(Default)]
pub struct Releases {
    launch: Launch,
    generation: u64,
    worker: Option<async_runtime::JoinHandle<()>>,
    available: Option<String>,
    manual: bool,
}

impl Releases {
    pub fn new(enabled: bool, settings: &Path) -> Self {
        // A relaunched binary must not loop if the OS installer returned without upgrading.
        let restarted = fs::remove_file(settings.with_file_name("update-restart")).is_ok();
        let mut service = Self::default();
        if enabled && !restarted && supported_build() {
            service.launch = Launch::Waiting;
        }
        service
    }

    pub fn starting(&self) -> bool {
        !matches!(self.launch, Launch::Ready)
    }

    pub fn version(&self) -> Option<String> {
        self.available.clone()
    }

    fn skip(&mut self) {
        if let Launch::Fetching(task) = &self.launch {
            task.abort();
            self.launch = Launch::Skipped;
        } else if matches!(self.launch, Launch::Waiting) {
            self.launch = Launch::Skipped;
        }
    }

    pub fn cancel(&mut self) {
        self.skip();
        self.generation += 1;
        if let Some(worker) = self.worker.take() {
            worker.abort();
        }
        self.available = None;
        self.manual = false;
    }

    fn can_check(&self) -> bool {
        !self.starting() && self.worker.is_none()
    }
}

fn supported(bundle: Option<BundleType>, exe: &Path) -> bool {
    match bundle {
        Some(BundleType::App) => exe
            .parent()
            .is_some_and(|dir| dir.ends_with("Contents/MacOS")),
        Some(BundleType::AppImage | BundleType::Deb | BundleType::Rpm | BundleType::Nsis) => true,
        _ => false,
    }
}

fn supported_build() -> bool {
    !cfg!(debug_assertions)
        && (PORTABLE
            || std::env::current_exe()
                .is_ok_and(|exe| supported(tauri::utils::platform::bundle_type(), &exe)))
}

fn trusted(url: &tauri::Url, portable: bool) -> bool {
    url.scheme() == "https"
        && url.host_str() == Some("github.com")
        && (portable == url.path().ends_with(".zip"))
        && url
            .path()
            .starts_with("/itskabanov/tinyvoice/releases/download/")
}

async fn latest(app: &AppHandle, timeout: u64) -> tauri_plugin_updater::Result<Option<Update>> {
    let mut builder = app.updater_builder().timeout(Duration::from_secs(timeout));
    if PORTABLE {
        builder = builder.target("windows-x86_64-portable");
    }
    let update = builder.build()?.check().await?;
    if let Some(release) = &update
        && !trusted(&release.download_url, PORTABLE)
    {
        return Err(tauri_plugin_updater::Error::InsecureTransportProtocol);
    }
    Ok(update)
}

#[derive(Clone, Serialize)]
struct Progress<'a> {
    phase: &'static str,
    version: &'a str,
    percent: Option<u64>,
}

async fn fetch(window: WebviewWindow) -> Result<Option<(Update, Vec<u8>)>, &'static str> {
    // An offline check is normal. Report a failure if a visible download fails.
    let Ok(Some(mut release)) = latest(window.app_handle(), 5).await else {
        return Ok(None);
    };
    // A menu-bar-only launch stays silent unless an update is actually available.
    let _ = window.show();
    let version = release.version.clone();
    let progress = |percent| {
        let _ = window.emit(
            "startup-update",
            Progress {
                phase: "download",
                version: &version,
                percent,
            },
        );
    };
    progress(None);
    release.timeout = Some(Duration::from_secs(300));
    let mut received = 0;
    let mut last = None;
    let bytes = release
        .download(
            |chunk, total| {
                received += chunk as u64;
                let percent = total
                    .filter(|n| *n > 0)
                    .map(|n| (100 * received / n).min(100));
                if last != percent {
                    last = percent;
                    progress(percent);
                }
            },
            || {},
        )
        .await
        .map_err(|_| "networkError")?;
    Ok(Some((release, bytes)))
}

fn install(release: Update, bytes: &[u8]) -> Result<(), Box<dyn std::error::Error>> {
    #[cfg(all(windows, feature = "portable"))]
    {
        release.verify(bytes)?;
        crate::portable::replace(bytes)?;
    }
    #[cfg(not(all(windows, feature = "portable")))]
    release.restart_after_install(true).install(bytes)?;
    Ok(())
}

#[tauri::command]
pub fn skip_update(state: tauri::State<AppState>) {
    state.releases.lock().unwrap().skip();
}

#[tauri::command]
pub async fn startup(window: WebviewWindow) -> Result<(), &'static str> {
    if window.label() != "main" {
        return Err("saveError");
    }
    let app = window.app_handle();
    let state = app.state::<AppState>();
    if state
        .first_window
        .load(std::sync::atomic::Ordering::Acquire)
    {
        let _ = window.show();
    }
    let task = {
        let mut service = state.releases.lock().unwrap();
        match service.launch {
            Launch::Waiting => {}
            Launch::Skipped | Launch::Ready => {
                service.launch = Launch::Ready;
                return Ok(());
            }
            _ => return Err("saveError"),
        }
        let task = async_runtime::spawn(fetch(window.clone()));
        service.launch = Launch::Fetching(task.inner().abort_handle());
        task
    };

    let result = task.await;
    let (release, bytes) = {
        let mut service = state.releases.lock().unwrap();
        if matches!(service.launch, Launch::Skipped) {
            service.launch = Launch::Ready;
            return Ok(());
        }
        match result {
            Ok(Ok(Some(package))) => {
                service.launch = Launch::Installing;
                package
            }
            Ok(Err(error)) => {
                service.launch = Launch::Ready;
                return Err(error);
            }
            _ => {
                // Checking must never make offline dictation depend on a network.
                service.launch = Launch::Ready;
                return Ok(());
            }
        }
    };
    let _ = window.emit(
        "startup-update",
        Progress {
            phase: "installing",
            version: &release.version,
            percent: Some(100),
        },
    );
    let marker = state.path.with_file_name("update-restart");
    let installed = async_runtime::spawn_blocking(move || {
        fs::write(&marker, &release.version).map_err(|_| "saveError")?;
        if let Err(e) = install(release, &bytes) {
            let _ = fs::remove_file(marker);
            eprintln!("Could not install TinyVoice update: {e}");
            return Err("saveError");
        }
        Ok(())
    })
    .await;
    if matches!(installed, Ok(Ok(()))) {
        // NSIS starts the new process itself. Other packages require a relaunch.
        app.restart();
    }
    state.releases.lock().unwrap().launch = Launch::Ready;
    Err("saveError")
}

#[tauri::command]
pub fn restart_to_update(app: AppHandle) -> Result<(), &'static str> {
    let state = app.state::<AppState>();
    let enabled = state.prefs.lock().unwrap().app_updates;
    if !enabled || state.releases.lock().unwrap().available.is_none() {
        return Err("saveError");
    }
    app.request_restart();
    Ok(())
}

// Once dictation is available, checks are informational. Never swap binaries mid-session.
pub fn check(app: &AppHandle, manual: bool) {
    let notify = |label: &str| {
        if manual {
            let _ = app.emit_to("main", "tray-status", label);
        }
    };
    if !supported_build() {
        notify("networkError");
        return;
    }
    let state = app.state::<AppState>();
    let automatic = state.prefs.lock().unwrap().app_updates;
    if !manual && !automatic {
        return;
    }
    let mut service = state.releases.lock().unwrap();
    if service.starting() {
        return;
    }
    notify("checking");
    service.manual |= manual;
    if !service.can_check() {
        return;
    }
    let generation = service.generation;
    let handle = app.clone();
    service.worker = Some(async_runtime::spawn(async move {
        let result = latest(&handle, 25).await;
        let state = handle.state::<AppState>();
        let mut service = state.releases.lock().unwrap();
        if service.generation != generation {
            return;
        }
        service.worker = None;
        let status = match result {
            Ok(update) => {
                service.available = update.map(|r| r.version);
                let _ = handle.emit_to("main", "release-ready", service.version());
                if service.available.is_some() {
                    "available"
                } else {
                    "current"
                }
            }
            Err(_) => "networkError",
        };
        if std::mem::take(&mut service.manual) {
            let _ = handle.emit_to("main", "tray-status", status);
        }
    }));
}

pub fn on_quit(app: &AppHandle, api: &tauri::ExitRequestApi) {
    if let Some(state) = app.try_state::<AppState>() {
        let mut service = state.releases.lock().unwrap();
        if matches!(service.launch, Launch::Installing) {
            api.prevent_exit();
        } else {
            service.cancel();
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn portable_and_installed_downloads_cannot_cross_over() {
        let path = "https://github.com/itskabanov/tinyvoice/releases/download/v0.1.9/TinyVoice";
        let zip = format!("{path}_x64-portable.zip").parse().unwrap();
        let setup = format!("{path}_x64-setup.exe").parse().unwrap();
        assert!(trusted(&zip, true) && !trusted(&zip, false));
        assert!(trusted(&setup, false) && !trusted(&setup, true));
        for url in [
            path.replace("https:", "http:"),
            path.replace("itskabanov", "another-owner"),
            path.replace("github.com", "example.org"),
        ] {
            assert!(!trusted(&url.parse().unwrap(), false));
        }
    }

    #[test]
    fn skipping_aborts_the_download_but_cannot_interrupt_installation() {
        let task = async_runtime::spawn(std::future::pending::<()>());
        let mut service = Releases {
            launch: Launch::Fetching(task.inner().abort_handle()),
            ..Default::default()
        };
        assert!(!service.can_check());
        service.skip();
        assert!(matches!(service.launch, Launch::Skipped));
        assert!(async_runtime::block_on(task).is_err());
        service.launch = Launch::Installing;
        service.cancel();
        assert!(matches!(service.launch, Launch::Installing));
    }

    #[test]
    fn restart_marker_is_consumed_exactly_once() {
        let dir = tempfile::tempdir().unwrap();
        let marker = dir.path().join("update-restart");
        fs::write(&marker, b"0.1.9").unwrap();
        let service = Releases::new(true, &dir.path().join("settings.json"));
        assert!(!service.starting());
        assert!(!marker.exists());
        assert!(!Releases::new(false, &dir.path().join("settings.json")).starting());
    }

    #[test]
    fn skips_unbundled_executables() {
        assert!(!supported(None, Path::new("/tmp/tinyvoice")));
        assert!(!supported(
            Some(BundleType::App),
            Path::new("/tmp/target/release/tinyvoice")
        ));
        assert!(supported(
            Some(BundleType::App),
            Path::new("/tmp/TinyVoice.app/Contents/MacOS/tinyvoice")
        ));
        for bundle in [
            BundleType::Deb,
            BundleType::Rpm,
            BundleType::Nsis,
            BundleType::AppImage,
        ] {
            assert!(supported(Some(bundle), Path::new("tinyvoice")));
        }
    }

    #[test]
    fn cancellation_invalidates_the_previous_check() {
        let mut service = Releases::default();
        assert!(service.can_check());
        let generation = service.generation;
        service.cancel();
        assert_ne!(generation, service.generation);
        service.launch = Launch::Installing;
        assert!(!service.can_check());
    }

    #[test]
    #[cfg(target_os = "macos")]
    #[ignore]
    fn signed_macos_bundle_installs_in_isolation() {
        use tauri::test::{mock_builder, mock_context, noop_assets};
        let root = tempfile::tempdir().unwrap();
        let bundle = root.path().join("TinyVoice.app");
        let exe = bundle.join("Contents/MacOS/tinyvoice");
        fs::create_dir_all(exe.parent().unwrap()).unwrap();
        fs::write(&exe, b"previous").unwrap();
        let mut context = mock_context(noop_assets());
        let config: serde_json::Value =
            serde_json::from_str(include_str!("../tauri.conf.json")).unwrap();
        context.config_mut().plugins = serde_json::from_value(config["plugins"].clone()).unwrap();
        context.package_info_mut().version = "0.0.0".parse().unwrap();
        let app = mock_builder()
            .plugin(tauri_plugin_updater::Builder::new().build())
            .build(context)
            .unwrap();
        let updater = app
            .updater_builder()
            .executable_path(exe.clone())
            .build()
            .unwrap();
        let manifest_file = std::path::PathBuf::from(std::env::var_os("UPDATE_MANIFEST").unwrap());
        let dir = manifest_file.parent().unwrap();
        let manifest = fs::read(&manifest_file).unwrap();
        let mut metadata: serde_json::Value = serde_json::from_slice(&manifest).unwrap();
        let data = fs::read(dir.join("TinyVoice.app.tar.gz")).unwrap();
        let release = updater.restore_update(metadata.clone()).unwrap().unwrap();
        assert!(release.install(&data[..64]).is_err());
        assert_eq!(fs::read(&exe).unwrap(), b"previous");
        metadata["version"] = "9999.0.0".into();
        let wrong_version = updater.restore_update(metadata.clone()).unwrap().unwrap();
        assert!(wrong_version.verify(&data).is_err());
        metadata["version"] = "0.0.0".into();
        assert!(updater.restore_update(metadata).unwrap().is_none());
        install(release, &data).unwrap();
        let expected = dir.join("TinyVoice.app/Contents/MacOS/tinyvoice");
        assert!(fs::read(&exe).unwrap() == fs::read(expected).unwrap());
    }
}
