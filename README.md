<p align="center">
  <img src="src-tauri/icons/128x128.png" alt="" width="88" height="88">
</p>

<h1 align="center">TinyVoice</h1>

<p align="center">
  <a href="https://github.com/itskabanov/tinyvoice/actions/workflows/desktop.yml"><img alt="Desktop build" src="https://github.com/itskabanov/tinyvoice/actions/workflows/desktop.yml/badge.svg"></a>
  <a href="https://github.com/itskabanov/tinyvoice/releases"><img alt="GitHub releases" src="https://img.shields.io/github/v/release/itskabanov/tinyvoice?label=release&amp;color=1687f8"></a>
  <a href="https://github.com/itskabanov/tinyvoice/releases/latest"><img alt="Total GitHub release downloads" src="https://img.shields.io/github/downloads/itskabanov/tinyvoice/total?label=downloads&amp;color=189968"></a>
  <a href="LICENSE"><img alt="Apache License 2.0" src="https://img.shields.io/badge/license-Apache_2.0-2885ce"></a>
</p>

<p align="center">
  <strong>Dictate wherever you type.</strong><br>
  Press a shortcut, speak, and let TinyVoice put the words at your cursor.<br>
  Speech recognition runs on your computer with <a href="https://github.com/dkaraush/tinyasr">tinyasr</a>.
</p>

<p align="center">
  <img src="docs/dictation.png" width="600" alt="The dark TinyVoice main window with microphone and spoken language controls.">
</p>

<p align="center">
  <a href="https://github.com/itskabanov/tinyvoice/releases/latest"><strong>Download</strong></a> ·
  <a href="#first-dictation">First dictation</a> ·
  <a href="#dictation-statistics">Statistics</a> ·
  <a href="#languages-and-models">Languages</a> ·
  <a href="#automatic-updates">Updates</a> ·
  <a href="#privacy">Privacy</a> ·
  <a href="#build-from-source">Build</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

## Download

Choose an installer from the [latest release](https://github.com/itskabanov/tinyvoice/releases/latest).

| System | Installer |
| --- | --- |
| macOS on Apple silicon | Open the `.dmg` and drag TinyVoice to Applications. |
| Windows x64 | Run the `.exe` installer. |
| Windows x64 · Portable | Extract `_x64-portable.zip` into a writable folder and run `TinyVoice.exe`. |
| Linux x64 | Install the `.deb` or `.rpm`, or make the `.AppImage` executable and run it. |

The macOS build is ad hoc signed and has no Apple notarization. The Windows installer has no publisher certificate. Your OS may display a warning. The `.sig` files and `.app.tar.gz` archive are for the built-in updater.

### Portable Windows edition

Choose **Portable ZIP** to try TinyVoice without installing it. Extract the whole ZIP before opening the app. You need the Microsoft Edge WebView2 Runtime and an internet connection for the first speech pack. Choose your language on the first screen, check the download size and click **Download**. After that, dictation works offline.

The portable edition contains a voice activity detector and no language packs. It keeps settings, statistics, the WebView profile and downloaded models in `data` next to the executable. Move the whole folder to keep them. Automatic updates replace only the executable. To update manually, quit TinyVoice and extract the new portable ZIP into the same folder, keeping `data` intact.

## First dictation

<p align="center">
  <img src="docs/shortcut.gif" width="350" alt="The floating recorder shows a live waveform, elapsed time, cancel and stop controls.">
</p>

1. Open TinyVoice and choose your microphone and spoken language at the bottom of the window.
2. Place the cursor in a text field in another app. Tap the shortcut to start, then tap again to finish. For a short reply, hold the shortcut while you speak and release it when you finish.
3. Allow microphone access when prompted. Use the floating **×** button or <kbd>Esc</kbd> to discard a recording.

| Platform | Default shortcut | Where to find TinyVoice |
| --- | --- | --- |
| macOS | <kbd>⌥ Option</kbd> + <kbd>Space</kbd> | Menu bar |
| Windows | <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Space</kbd> | System tray |
| Linux | <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Space</kbd> | Desktop tray on supported desktops |

On macOS the first launch opens the main window. By default, subsequent launches start in the menu bar. Closing the window leaves the shortcut active. To hide the icon, turn off **Settings → Show in menu bar**. Open TinyVoice from Finder or Spotlight to return to the window. Settings includes **Check for Updates…** and **Quit**, plus **Transcribe File…** when the icon is hidden.

If macOS blocks dictation, click **Allow microphone access** in TinyVoice. Permission prompts fade after five seconds. Reopen Settings to see any outstanding requests. If you previously denied access, this opens **System Settings → Privacy & Security → Microphone**. Enable TinyVoice, then return to the app and start dictation. You can check the input level while speaking and switch microphones at the bottom of the window.

**Paste at cursor** uses the system clipboard. On macOS, choose **Allow Accessibility** in Settings to enable pasting. If the original target is no longer in front when dictation ends, the text stays on the clipboard. Starting with the on-screen microphone also copies the text for manual pasting.

If macOS allows access to a text field but blocks the paste keystroke, TinyVoice can insert the transcript directly into the original field. This requires a writable, non-secure text field or text area that still has focus.

On Wayland, TinyVoice uses clipboard mode. Global shortcuts depend on the desktop environment. If a shortcut is unavailable, pick another in Settings or use the microphone button.

### Choose a shortcut

Open **Settings → Shortcut** and press a single key such as <kbd>F8</kbd> or a combination such as <kbd>Control</kbd> + <kbd>Shift</kbd> + <kbd>D</kbd>. Check the preview, then choose **Save**. Press <kbd>Esc</kbd> to cancel. If the system rejects the new shortcut, the previous one stays active.

Choose a key you rarely use. A global shortcut reserves that key in other apps while TinyVoice runs. Modifiers such as Shift or Command need a second key. Escape is reserved for cancellation and the system paste shortcut is reserved for inserting text.

Turn on **Push to Talk** to record only while holding the shortcut or the microphone button. Releasing it ends the recording, even after a brief press. Leave this setting off to use both tap and hold.

On macOS, choose **Fn** in the shortcut picker to dictate by holding the Fn or Globe key alone. Grant Accessibility access and set the system action for that key to **Do Nothing** in Keyboard settings. Wait for the bar to appear before speaking. TinyVoice ignores brief taps and discards Fn combinations. Choosing a different shortcut restores your previous Push to Talk setting.

### Dictation bar

To see words appear as you speak, choose **Settings → Dictation bar → Large**. Drag the preview or the waveform during a recording to position the bar. TinyVoice remembers the relative position on the display under your pointer. **Reset position** returns it to the bottom center. **Top** pins a compact caption to the top of the display and preserves the other sizes’ saved position.

| Size | Live controls |
| --- | --- |
| Small | Waveform, cancel and stop |
| Medium | All the controls plus elapsed time |
| Large | A streaming transcript above the controls |
| Top | One line of live text, waveform, cancel and stop |

<p align="center">
  <img src="docs/shortbar.png" width="47%" alt="The draggable large dictation bar preview with a streaming transcript.">
  <img src="docs/message.png" width="47%" alt="A finished dictation in a message bubble with a copy button.">
</p>

### Recording and audio files

Choose **Start Recording…** from the tray to start hands-free transcription from the selected microphone. Use **Stop** to finish. Only audio from the selected microphone is captured. Make sure everyone agrees before transcribing.

Choose **Transcribe File…** to open a local audio file. Choose the spoken language first. Supported formats include WAV, MP3, M4A, FLAC and Ogg Vorbis. The app decodes audio in chunks, mixes the channels and resamples to 16 kHz. The result is copied to the clipboard and added to the current session’s history. Press **Esc** to cancel.

The microphone waveform responds to speech detected locally by Silero. It settles during pauses and stays still while TinyVoice finishes recognition. The meter only affects the display. The recognizer receives the complete recording.

## Dictation statistics

Click the bar chart in the window header or choose **Statistics** from the tray. View today or yesterday by hour, the last 7 or 30 calendar days by day, or all recorded activity. Hover over a bar or focus the chart and use the arrow keys to inspect a time interval.

<p align="center">
  <img src="docs/statistics.png" width="600" alt="A sample week in TinyVoice with 2,197 words across 56 dictations and an estimated 37 minutes saved.">
</p>

TinyVoice counts completed microphone dictations from the first use of this feature. Audio file imports, canceled recordings and empty results are excluded. The speaking rate is the total word count divided by the total minutes recorded, including pauses. ICU4X identifies word boundaries across writing systems.

**Time saved** estimates how long typing the same words would take, minus the recorded time. Click the green estimate to set your typing speed. It starts at 40 words per minute. An estimate below zero displays as zero. Clearing statistics resets every period and leaves session history intact.

## Languages and models

**English, Russian and Ukrainian** share a 33.4 MB speech pack included in the standard packages. You can dictate in these languages offline from the first launch. The portable ZIP lets you choose your first pack.

On Windows and macOS, select **Automatic (keyboard language)** in the spoken language list or tray menu. TinyVoice reads the keyboard layout once per microphone recording. The flag on the bar shows the language in use. If the layout is unavailable or its pack is missing, TinyVoice uses your last manual choice. File imports always use that manual language. Choosing a specific language turns off keyboard matching.

If your system language needs another pack, TinyVoice offers it on first launch and shows its size before you download it. You can also select a language marked with a down arrow at any time. A single download may unlock several languages.

**Settings → Speech models** groups languages that share a model. Search by language, then download or remove the whole pack. Downloading here keeps the current dictation language. Switch to a different pack before removing the one in use. The bundled pack stays available offline.

**Settings → App data** shows the space taken by bundled assets, downloaded models and temporary data. Clearing the cache unloads the model from memory and removes stale model files. It keeps installed packs, preferences and the current history. The next dictation loads the model again.

<details>
<summary>Preview the first launch and settings</summary>

<p align="center">
  <img src="docs/first-launch.png" width="47%" alt="A duck checks its watch as TinyVoice prepares the English model.">
  <img src="docs/settings.png" width="47%" alt="Settings for the shortcut, microphone, languages, pasting and Push to Talk.">
</p>

</details>

| Setting | Choices |
| --- | --- |
| Spoken language | 76 language and script options across 37 [speech packs](engine.json) |
| Interface language | Choose any of the 76 language and script options in the speech catalog. **Automatic** uses the first supported system preference and falls back to English. |

Changing the interface language leaves the spoken language unchanged. Search either language list by language code, local name, native name or English name. Use the arrow keys to move, Enter to choose, and Escape to dismiss the list.

## Support development

The optional GRAM donation panel in **Settings** displays Ivan Kabanov’s wallet address. Copy it or scan the locally generated QR code. The QR code contains the address alone. TinyVoice never requests wallet access or initiates a transfer.

## Automatic updates

The two switches in **Settings** are independent and enabled by default. Checks run at startup and once an hour while TinyVoice is running.

| Setting | What happens |
| --- | --- |
| **Update the app automatically** | On launch, TinyVoice checks for a newer stable release. It shows download progress, verifies the signature and version, installs the update and restarts. Choose **Cancel** before installation to keep using the current version. |
| **Update models automatically** | TinyVoice checks installed speech models and the voice activity detector against the tinyasr catalog. It verifies compatibility before activation. A recording in progress keeps its current model. |

While TinyVoice is running, hourly checks only announce updates. Choose **Restart and update** in Settings when you are ready, or wait until the next launch. Closing the window keeps TinyVoice running. Turning off model updates still allows you to add a language manually.

**Upgrading from 0.1.8 or earlier?** With automatic updates enabled, choose **Check for Updates…**, wait for **Installs on quit**, then choose **Quit** from the tray and reopen TinyVoice. Starting with 0.1.9, future updates install at launch.

Choose **Check for Updates…** from the tray or the Settings page in TinyVoice on macOS to check manually. When automatic app updates are off, this checks availability without downloading anything. Versions earlier than 0.1.1 require a manual upgrade. The updater needs a published GitHub release with a signed package for your platform. If the feed is unavailable, dictation continues with your current version. See [Releasing TinyVoice](docs/releases.md) for signing and release instructions.

## Privacy

- Audio is processed in memory on your computer. TinyVoice does not save recordings or send speech to a server.
- **History** keeps up to 100 transcripts in memory for search and copying. Clear it at any time or quit to end the session.
- **Statistics** keeps local counters across restarts. Use the trash button on that page and confirm **Clear** to erase them.
- The last copied text may remain on your clipboard or in a clipboard manager after you quit.
- Model downloads and update checks contact GitHub. No account or API key is required.

Read [Security and privacy](SECURITY.md) for details on stored settings, network requests and reporting issues.

## Build from source

Install Node.js 24 with npm, stable Rust and the [Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/) for your platform. Linux also needs ALSA development headers. The [desktop workflow](.github/workflows/desktop.yml) lists the packages used on Ubuntu.

Run these commands from the repository root.

```sh
npm ci
npm run dev
```

The install step fetches the tinyasr sources and bundled model files pinned in [engine.json](engine.json). It verifies SHA-256 checksums before writing to `.vendor/` and `src-tauri/resources/`. Run `npm run prepare` to restore missing build inputs.

### Check a change

```sh
npm run check
npx playwright install chromium
npm run test:ui
```

The checks cover the frontend build, catalog, translations and native tests. The UI tests use a simulated desktop bridge. See [Contributing](CONTRIBUTING.md) for testing with real models, local audio and desktop permissions.

### Package the app

Build on the target operating system. Packages appear in `src-tauri/target/release/bundle/`.

| Target | Command |
| --- | --- |
| macOS | `npm run build -- --bundles app,dmg` |
| Windows | `npm run build -- --bundles nsis` |
| Linux | `npm run build -- --bundles deb,rpm,appimage` |

For local macOS builds, run `npm run build:mac` with one valid Apple Development certificate in your keychain. With several identities, set `APPLE_SIGNING_IDENTITY` to the exact name to use. Keep the same identity and installation path between builds so macOS can recognize TinyVoice. When switching from an ad hoc build, remove the previous entry in **System Settings → Privacy & Security → Accessibility** and add the new TinyVoice app if needed. The shield beside **Paste at cursor** reopens these settings after the hint fades.

The default macOS build uses an ad hoc signature. Public distribution requires a separate signing and notarization process. Use the [signed release workflow](docs/releases.md) to generate the updater payload and manifest.

## Credits and license

Created by [Ivan Kabanov](https://github.com/itskabanov). Copyright 2026 Ivan Kabanov. The TinyVoice source code is distributed under the [Apache License 2.0](LICENSE).

Speech recognition uses [tinyasr](https://github.com/dkaraush/tinyasr) with [Silero VAD](https://github.com/snakers4/silero-vad). Local audio import uses [Symphonia](https://github.com/pdeljanov/Symphonia). The donation QR code uses [qrcode.react](https://github.com/zpao/qrcode.react). The interface uses [Phosphor Icons](https://phosphoricons.com/).

All sticker animations come from Telegram and belong to their respective creators. The UpdateDuck and TeleLakelGramLogo animations are distributed separately from the source code license. See [NOTICE](NOTICE) for asset credits and third-party terms.
