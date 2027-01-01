use flate2::read::GzDecoder;
use serde::Deserialize;
use sha2::{Digest, Sha256};
use std::{
    fs,
    io::Read,
    path::{Path, PathBuf},
    sync::LazyLock,
    time::Duration,
};
use tauri::{AppHandle, Emitter, Manager};
use tinyasr::{Files, Models};

#[derive(Deserialize)]
pub struct Engine {
    pub revision: String,
    pub packs: Vec<Pack>,
}

#[derive(Deserialize, Clone)]
pub struct Pack {
    pub file: String,
    pub hash: String,
    pub oid: String,
    pub bytes: usize,
    pub bundled: bool,
    pub languages: Vec<String>,
}

pub static ENGINE: LazyLock<Engine> = LazyLock::new(|| {
    let mut engine: Engine = serde_json::from_str(include_str!("../../engine.json")).unwrap();
    if crate::PORTABLE {
        for pack in &mut engine.packs {
            pack.bundled = false;
        }
    }
    engine
});

pub fn pack(language: &str) -> Option<&'static Pack> {
    ENGINE
        .packs
        .iter()
        .find(|p| p.languages.iter().any(|l| l == language))
}

fn vad() -> &'static Pack {
    ENGINE
        .packs
        .iter()
        .find(|p| p.file == "silero_vad.onnx.gz")
        .unwrap()
}

pub fn directory(app: &AppHandle) -> PathBuf {
    #[cfg(all(windows, feature = "portable"))]
    return app.state::<crate::portable::Directory>().0.join("models");
    #[cfg(not(all(windows, feature = "portable")))]
    app.path().app_data_dir().unwrap().join("models")
}

#[cfg(all(windows, feature = "portable"))]
pub fn initialize_vad(dir: &Path) -> std::io::Result<()> {
    let pack = vad();
    let path = dir.join(&pack.hash);
    if !fs::read(&path).is_ok_and(|bytes| pack.valid(&bytes)) {
        let contents = include_bytes!("../resources/silero_vad.onnx.gz");
        if !pack.valid(contents) {
            return Err(std::io::Error::other("Voice detector checksum mismatch"));
        }
        fs::create_dir_all(dir)?;
        let temporary = path.with_extension("part");
        fs::write(&temporary, contents)?;
        fs::rename(temporary, path)?;
    }
    Ok(())
}
pub fn active(app: &AppHandle, base: &Pack) -> Pack {
    crate::updates::active(&directory(app), base)
}
pub fn active_vad(app: &AppHandle) -> Pack {
    active(app, vad())
}

pub fn inflate(data: &[u8]) -> Result<Vec<u8>, &'static str> {
    let mut out = Vec::new();
    GzDecoder::new(data)
        .take(256 * 1024 * 1024 + 1)
        .read_to_end(&mut out)
        .map_err(|_| "modelError")?;
    if out.len() > 256 * 1024 * 1024 {
        return Err("modelError");
    }
    Ok(out)
}
pub fn compatible(app: &AppHandle, base: &Pack, raw: &[u8]) -> bool {
    if base.languages.is_empty() {
        return tinyasr::Vad::from_onnx(raw).is_ok();
    }
    let vad = active_vad(app);
    let Ok(silence) = vad.unpack(&vad.path(app)) else {
        return false;
    };
    let Ok(models) = load(raw, &silence) else {
        return false;
    };
    base.languages
        .iter()
        .all(|l| tinyasr::Session::new(&models, l, Default::default()).is_ok())
}

pub struct EngineModels {
    pub recognizer: Models,
    pub detector: tinyasr::Vad,
}

impl Pack {
    pub fn path(&self, app: &AppHandle) -> PathBuf {
        if self.bundled {
            if cfg!(debug_assertions) {
                PathBuf::from(env!("CARGO_MANIFEST_DIR"))
                    .join("resources")
                    .join(&self.file)
            } else {
                app.path()
                    .resource_dir()
                    .unwrap()
                    .join("resources")
                    .join(&self.file)
            }
        } else {
            directory(app).join(&self.hash)
        }
    }

    fn valid(&self, bytes: &[u8]) -> bool {
        bytes.len() == self.bytes && format!("{:x}", Sha256::digest(bytes)) == self.hash
    }

    fn unpack(&self, path: &Path) -> Result<Vec<u8>, &'static str> {
        let data = fs::read(path).map_err(|_| "modelError")?;
        if !self.valid(&data) {
            return Err("modelError");
        }
        inflate(&data)
    }

    pub fn load(&self, app: &AppHandle) -> Result<EngineModels, &'static str> {
        let path = self.path(app);
        let asr = self.unpack(&path).inspect_err(|_| {
            if !self.bundled {
                let _ = fs::remove_file(&path);
            }
        })?;
        let vad = active_vad(app);
        let bytes = vad.unpack(&vad.path(app))?;
        Ok(EngineModels {
            recognizer: load(&asr, &bytes)?,
            detector: tinyasr::Vad::from_onnx(&bytes).map_err(|_| "modelError")?,
        })
    }
}

fn load(asr: &[u8], vad: &[u8]) -> Result<Models, &'static str> {
    let mut model = Models::load(Files { asr, vad }).map_err(|_| "modelError")?;
    model.set_threads(std::thread::available_parallelism().map_or(2, |n| n.get().min(4)));
    Ok(model)
}

pub fn installed(app: &AppHandle) -> Vec<String> {
    ENGINE
        .packs
        .iter()
        .filter(|p| {
            p.path(app)
                .metadata()
                .is_ok_and(|m| m.len() == p.bytes as u64)
        })
        .flat_map(|p| p.languages.clone())
        .collect()
}

pub fn download(app: &AppHandle, lang: &str) -> Result<(), &'static str> {
    let p = pack(lang).ok_or("modelError")?;
    if p.bundled {
        return Err("modelError");
    }
    let bytes = fetch(&ENGINE.revision, &p.file, p.bytes, |received| {
        let percent = received as f64 * 100.0 / p.bytes as f64;
        let _ = app.emit_to("main", "progress", percent);
        true
    })?;
    if !p.valid(&bytes) {
        return Err("modelError");
    }
    let state = app.state::<crate::AppState>();
    let _guard = state.prefs.lock().unwrap();
    let path = p.path(app);
    let temp = path.with_extension("part");
    fs::create_dir_all(path.parent().unwrap()).map_err(|_| "saveError")?;
    fs::write(&temp, bytes)
        .and_then(|_| fs::rename(&temp, &path))
        .map_err(|_| "saveError")
}

pub fn fetch(
    revision: &str,
    file: &str,
    size: usize,
    mut progress: impl FnMut(usize) -> bool,
) -> Result<Vec<u8>, &'static str> {
    let url =
        format!("https://raw.githubusercontent.com/dkaraush/tinyasr/{revision}/models/{file}");
    let agent: ureq::Agent = ureq::Agent::config_builder()
        .timeout_global(Some(Duration::from_secs(240)))
        .build()
        .into();
    let mut response = agent.get(&url).call().map_err(|_| "networkError")?;
    let mut reader = response.body_mut().as_reader().take(size as u64 + 1);
    let mut bytes = Vec::with_capacity(size);
    let mut buf = [0; 65536];
    let mut percent = 0;
    loop {
        let n = reader.read(&mut buf).map_err(|_| "networkError")?;
        if n == 0 {
            break;
        }
        bytes.extend_from_slice(&buf[..n]);
        let next = bytes.len() * 100 / size;
        if next != percent {
            percent = next;
            if !progress(bytes.len()) {
                return Err("networkError");
            }
        }
    }
    if bytes.len() != size {
        return Err("modelError");
    }
    Ok(bytes)
}

#[derive(Default)]
pub struct Transcript {
    pub text: String,
    pub partial: String,
}

impl Transcript {
    pub fn begin(&mut self, session: &mut tinyasr::Session<'_>) {
        self.apply(session.push(&[0.0; 4800]));
    }

    pub fn end(&mut self, session: &mut tinyasr::Session<'_>) {
        self.apply(session.push(&[0.0; 4800]));
        self.apply(session.finish());
    }

    pub fn apply(&mut self, events: Vec<tinyasr::Event>) {
        use tinyasr::Event::*;
        for event in events {
            let replace = matches!(event, Replace(_));
            match event {
                Commit(words) | Replace(words) => {
                    if replace {
                        self.text.clear();
                    }
                    self.partial.clear();
                    append(&mut self.text, words);
                }
                Partial { open, tail } => {
                    self.partial.clear();
                    append(&mut self.partial, open.into_iter().chain(tail));
                }
                Eou { .. } => {}
            }
        }
    }
}

fn append(out: &mut String, words: impl IntoIterator<Item = tinyasr::Word>) {
    for w in words {
        if !out.is_empty() && !w.join && !out.ends_with('\n') {
            out.push(' ')
        }
        out.push_str(&w.text);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tinyasr::Session;

    fn bundled() -> Models {
        let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("resources");
        let en = pack("en").unwrap();
        load(
            &en.unpack(&dir.join(&en.file)).unwrap(),
            &vad().unpack(&dir.join(&vad().file)).unwrap(),
        )
        .unwrap()
    }

    #[test]
    fn ambient_noise_does_not_activate_the_voice_meter() {
        let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("resources");
        let bytes = vad().unpack(&dir.join(&vad().file)).unwrap();
        let detector = tinyasr::Vad::from_onnx(&bytes).unwrap();
        let mut meter = crate::audio::VoiceMeter::new(&detector);
        let mut seed = 42_u32;
        for _ in 0..100 {
            let mut samples = [0.; 387];
            for sample in &mut samples {
                seed = seed.wrapping_mul(1664525).wrapping_add(1013904223);
                *sample = (seed as f32 / u32::MAX as f32 - 0.5) * 0.04;
            }
            meter.push(&samples);
            assert_eq!(meter.take(), 0.);
        }
        meter.push(&[0.; 16000]);
        assert_eq!(meter.take(), 0.);
    }

    #[test]
    fn silence_is_empty_in_all_bundled_languages() {
        let model = bundled();
        for lang in ["en", "ru", "uk"] {
            let mut session = Session::new(&model, lang, Default::default()).unwrap();
            let mut result = Transcript::default();
            result.apply(session.push(&[0.0; 32000]));
            result.apply(session.finish());
            assert!(result.text.is_empty());
        }
    }

    #[test]
    #[ignore]
    fn all_packs() {
        let dir = PathBuf::from(std::env::var("PACK_DIR").unwrap());
        let vad = vad().unpack(&dir.join(&vad().file)).unwrap();
        for p in &ENGINE.packs {
            if p.languages.is_empty() {
                continue;
            }
            let model = load(&p.unpack(&dir.join(&p.file)).unwrap(), &vad).unwrap();
            println!("{} {:?}", p.file, model.langs());
            for lang in &p.languages {
                Session::new(&model, lang, Default::default()).unwrap();
            }
        }
    }

    #[test]
    #[ignore]
    fn imported_speech() {
        let model = bundled();
        let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("resources");
        let bytes = vad().unpack(&dir.join(&vad().file)).unwrap();
        let detector = tinyasr::Vad::from_onnx(&bytes).unwrap();
        let lang = std::env::var("SPEECH_LANG").unwrap_or_else(|_| "en".to_string());
        for path in std::env::split_paths(&std::env::var_os("SPEECH_AUDIO").unwrap()) {
            let mut meter = crate::audio::VoiceMeter::new(&detector);
            let mut session = Session::new(&model, &lang, Default::default()).unwrap();
            let mut result = Transcript::default();
            result.begin(&mut session);
            assert!(
                crate::import::decode(&path, |samples| {
                    meter.push(samples);
                    result.apply(session.push(samples));
                    true
                })
                .unwrap()
            );
            result.end(&mut session);
            assert!(meter.take() > 0.04);
            meter.push(&[0.; 16000]);
            assert_eq!(meter.take(), 0.);
            assert!(
                result
                    .text
                    .to_lowercase()
                    .contains(&std::env::var("EXPECTED").unwrap()),
                "{}",
                path.display()
            );
        }
    }

    #[test]
    #[ignore]
    fn recorded_speech() {
        let model = bundled();
        let lang = std::env::var("SPEECH_LANG").unwrap_or_else(|_| "en".to_string());
        let mut session = Session::new(&model, &lang, Default::default()).unwrap();
        let mut result = Transcript::default();
        result.begin(&mut session);
        let data = fs::read(std::env::var("SPEECH_PCM").unwrap()).unwrap();
        let samples = data
            .as_chunks::<4>()
            .0
            .iter()
            .map(|b| f32::from_le_bytes(*b))
            .collect::<Vec<_>>();
        for chunk in samples.chunks(480) {
            result.apply(session.push(chunk));
        }
        result.end(&mut session);
        println!("{}", result.text);
        assert!(
            result
                .text
                .to_lowercase()
                .contains(&std::env::var("EXPECTED").unwrap())
        );
    }
}
