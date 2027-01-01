use crate::{AppState, LOCALES, Preferences, audio, keyboard, models, show, ui_language};
use tauri::{
    AppHandle, Emitter, Manager, State,
    menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem, Submenu},
    tray::{TrayIconBuilder, TrayIconEvent},
};

fn title(value: &str) -> String {
    value.replace('&', "&&")
}

fn build(
    app: &AppHandle,
    prefs: &Preferences,
    labels: &[(String, String)],
    inputs: &[String],
    busy: bool,
) -> tauri::Result<Menu<tauri::Wry>> {
    let locale = ui_language(prefs);
    let t = &LOCALES[&locale];
    let label = |id: &str| t[id].as_str().unwrap_or_default().to_string();
    let item = |id: &str, enabled: bool, key: Option<&str>| {
        MenuItem::with_id(app, id, label(id), enabled, key)
    };
    let mic = if prefs.device.is_empty() {
        audio::default_name().unwrap_or_else(|| label("mic"))
    } else {
        prefs.device.clone()
    };
    let microphones = Submenu::new(app, title(&mic), !busy)?;
    let system = CheckMenuItem::with_id(
        app,
        "device:",
        label("system"),
        true,
        prefs.device.is_empty(),
        None::<&str>,
    )?;
    microphones.append(&system)?;
    for name in inputs {
        let option = CheckMenuItem::with_id(
            app,
            format!("device:{name}"),
            title(name),
            true,
            prefs.device == *name,
            None::<&str>,
        )?;
        microphones.append(&option)?;
    }
    let keyboard = keyboard::supported();
    let automatic = title(&label("keyboardLanguage"));
    let lang = if keyboard && prefs.follow_keyboard {
        format!("🌐 {automatic}")
    } else {
        labels
            .iter()
            .find(|(code, _)| code == &prefs.lang)
            .map(|(_, name)| title(name))
            .unwrap_or_else(|| label("language"))
    };
    let languages = Submenu::new(app, lang, !busy && (!labels.is_empty() || keyboard))?;
    if keyboard {
        let option = CheckMenuItem::with_id(
            app,
            "lang:auto",
            format!("🌐 {automatic}"),
            true,
            prefs.follow_keyboard,
            None::<&str>,
        )?;
        languages.append(&option)?;
    }
    let installed = models::installed(app);
    let mut separated = false;
    for (code, name) in labels {
        let local = installed.contains(code);
        if !local && !separated {
            languages.append(&PredefinedMenuItem::separator(app)?)?;
            separated = true;
        }
        let name = if local {
            title(name)
        } else {
            format!("{}  ↓", title(name))
        };
        let option = CheckMenuItem::with_id(
            app,
            format!("lang:{code}"),
            name,
            true,
            !prefs.follow_keyboard && code == &prefs.lang,
            None::<&str>,
        )?;
        languages.append(&option)?;
    }
    let version = MenuItem::with_id(
        app,
        "version",
        format!("{} {}", label("version"), app.package_info().version),
        false,
        None::<&str>,
    )?;
    Menu::with_items(
        app,
        &[
            &item("open", true, Some("CmdOrCtrl+Comma"))?,
            &item("startRecording", !busy, None)?,
            &item("file", !busy, None)?,
            &item("statistics", true, None)?,
            &PredefinedMenuItem::separator(app)?,
            &microphones,
            &languages,
            &PredefinedMenuItem::separator(app)?,
            &version,
            &item("check", true, None)?,
            &item("quit", true, Some("CmdOrCtrl+Q"))?,
        ],
    )
}

#[tauri::command]
pub fn refresh_tray(
    app: AppHandle,
    state: State<AppState>,
    labels: Vec<(String, String)>,
    inputs: Vec<String>,
    busy: bool,
) -> Result<(), &'static str> {
    let prefs = state.prefs.lock().unwrap().clone();
    let tray = app.tray_by_id("tinyvoice").ok_or("saveError")?;
    let menu = build(&app, &prefs, &labels, &inputs, busy).map_err(|_| "saveError")?;
    tray.set_menu(Some(menu)).map_err(|_| "saveError")
}

pub fn set_visible(app: &AppHandle, visible: bool) -> Result<(), &'static str> {
    app.tray_by_id("tinyvoice")
        .ok_or("saveError")?
        .set_visible(visible)
        .map_err(|_| "saveError")
}

#[tauri::command]
pub fn check_for_updates(app: AppHandle) {
    crate::releases::check(&app, true);
}

#[tauri::command]
pub fn quit(app: AppHandle) {
    app.exit(0);
}

pub fn setup(app: &tauri::App) -> tauri::Result<()> {
    let prefs = app.state::<AppState>().prefs.lock().unwrap().clone();
    let tray = TrayIconBuilder::with_id("tinyvoice");
    let tray = if cfg!(target_os = "macos") {
        tray.icon_templated(tauri::image::Image::from_bytes(include_bytes!(
            "../icons/tray.png"
        ))?)
    } else {
        tray.icon(app.default_window_icon().unwrap().clone())
    };
    let tray = tray
        .tooltip("TinyVoice")
        .menu(&build(app.handle(), &prefs, &[], &[], false)?)
        .on_tray_icon_event(|tray, event| {
            if matches!(event, TrayIconEvent::Enter { .. }) {
                let _ = tray.app_handle().emit_to("main", "refresh-inputs", ());
            }
        })
        .on_menu_event(|app, event| {
            let id = event.id.as_ref();
            if id != "quit" && app.state::<AppState>().releases.lock().unwrap().starting() {
                show(app, "dictate");
                return;
            }
            match id {
                "quit" => quit(app.clone()),
                "open" => show(app, "dictate"),
                "statistics" => show(app, "statistics"),
                "check" => {
                    show(app, "settings");
                    check_for_updates(app.clone());
                }
                "startRecording" | "file" => {
                    show(app, "dictate");
                    let _ = app.emit_to("main", "tray-action", id);
                }
                _ if id.starts_with("device:") || id.starts_with("lang:") => {
                    if let Some(lang) = id.strip_prefix("lang:")
                        && lang != "auto"
                        && !models::installed(app).iter().any(|l| l == lang)
                    {
                        show(app, "dictate");
                    }
                    let _ = app.emit_to("main", "tray-action", id);
                }
                _ => {}
            }
        })
        .build(app)?;
    if cfg!(target_os = "macos") && !prefs.show_in_menu_bar {
        tray.set_visible(false)?;
    }
    Ok(())
}
