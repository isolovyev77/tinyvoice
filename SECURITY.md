# Reporting a security issue

Please use GitHub’s **Report a vulnerability** button on the Security tab if private reporting is enabled. Otherwise, contact [Ivan Kabanov](https://github.com/itskabanov) through a private channel listed on his profile. A public issue asking for a private contact is fine. Keep reproduction details and personal data out of that issue.

Include the TinyVoice version, operating system, affected feature and the smallest safe reproduction. Use synthetic speech in place of personal recordings.

## Data boundaries

- The native process opens the selected microphone for a dictation. tinyasr processes samples in memory. TinyVoice does not save audio files.
- The main window holds up to 100 transcripts in memory. Closing the window keeps this session alive. Clear history or quit to discard the entries.
- The configuration directory contains `statistics.json` after a successful microphone dictation. It stores daily word counts, recording durations and dictation counts by local completion date. Each new dictation drops hourly word counts older than yesterday. Statistics contain no transcript text or audio. Clearing history or the model cache preserves these counters. Clear them separately in **Statistics**.
- The system clipboard receives the final text. Clearing history does not clear the clipboard, other apps, clipboard managers or OS clipboard sync.
- With Paste at cursor enabled on macOS, TinyVoice can keep a reference to the focused Accessibility element during dictation to verify the destination. It does not read the contents of the field. When macOS blocks synthetic keystrokes, direct insertion requires permission to replace the selected text in that same field.
- The optional keyboard language setting reads the active layout when microphone dictation starts. The macOS Fn shortcut monitors modifier changes and checks a key press count to distinguish combinations. Neither feature records what you type.
- The app stores language, microphone name, shortcut and feature settings in its local configuration directory. Model files live in the app data directory or the application bundle.
- Model downloads go to GitHub. Checks request the public tinyasr file catalog. Downloads reveal which file was requested and ordinary network metadata such as the originating IP address. The updater sends no recordings or transcripts.
- Automatic model updates trust the upstream GitHub repository over HTTPS. The app checks Git object IDs and model compatibility before activation. These checks do not authenticate the model publisher independently of GitHub. Turn off **Update models automatically** to keep the currently installed versions.
- Application updates use the stable GitHub release feed for `itskabanov/tinyvoice`. TinyVoice accepts only newer versions and verifies the package and signed version on download and again before installing at launch. Turning off **Update the app automatically** disables automatic checks and installations. No speech or transcript is sent to the release service.
- The portable Windows edition uses a separate signed ZIP target. It extracts only `TinyVoice.exe` for an update. Its `data` folder includes settings, statistics, models and the WebView profile. Keep that directory and its parent writable only by trusted users.
