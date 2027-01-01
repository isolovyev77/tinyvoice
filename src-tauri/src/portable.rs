use std::{
    fs,
    io::{self, Cursor},
    path::PathBuf,
};
use tauri::{Manager, WebviewWindowBuilder};

pub struct Directory(pub PathBuf);

pub fn setup(app: &tauri::App) -> Result<PathBuf, Box<dyn std::error::Error>> {
    let dir = std::env::current_exe()?.with_file_name("data");
    fs::create_dir_all(&dir)?;
    crate::models::initialize_vad(&dir.join("models"))?;
    app.manage(Directory(dir.clone()));
    for window in &app.config().app.windows {
        WebviewWindowBuilder::from_config(app, window)?
            .data_directory(dir.join("WebView2"))
            .build()?;
    }
    Ok(dir)
}

// Only the signed executable is replaced. Never unpack archive paths into user data.
pub fn replace(bytes: &[u8]) -> Result<(), Box<dyn std::error::Error>> {
    let mut archive = zip::ZipArchive::new(Cursor::new(bytes))?;
    let mut exe = archive.by_name("TinyVoice.exe")?;
    if !exe.is_file() || !(1_000_000..=128_000_000).contains(&exe.size()) {
        return Err(io::Error::other("Invalid portable executable").into());
    }
    let mut temp = tempfile::NamedTempFile::new()?;
    if io::copy(&mut exe, &mut temp)? != exe.size() {
        return Err(io::Error::other("Truncated portable executable").into());
    }
    let path = temp.into_temp_path();
    self_replace::self_replace(&path)?;
    Ok(())
}
