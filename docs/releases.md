# Releasing TinyVoice

The desktop updater watches the latest published stable release of `itskabanov/tinyvoice` on GitHub. A signed update archive and a regular installer serve different purposes. Users install the first updater-enabled build manually. Version 0.1.0 predates automatic app updates.

## Signing identity

The [Tauri updater](https://v2.tauri.app/plugin/updater/) verifies packages using the public key in [tauri.conf.json](../src-tauri/tauri.conf.json). Keep the matching private key and its password outside the repository. Back them up separately. Losing this key prevents existing installations from authenticating future releases.

By default the desktop workflow builds installers on branch pushes. Keep the signing key on a trusted machine and download the workflow artifacts from the reviewed commit. Check that all three jobs succeeded. Sign each update package listed below with `npx tauri signer sign --app-version "$version" "$package"` using the signing environment variables. Collect the six packages, their signatures and the DMG in a clean directory. Set `GITHUB_REF_NAME` to the version tag and run `node scripts/manifest.mjs <directory>` to generate the combined feed.

To opt into automatic signing and draft creation on tag pushes, set the repository variable `SIGN_RELEASES` to `true` and configure both GitHub Actions secrets.

| Secret | Value |
| --- | --- |
| `TAURI_SIGNING_PRIVATE_KEY` | Contents of the private key file, with no surrounding quotes |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | The corresponding signing password |

Do not put either secret in a workflow file, command history, a Vite variable, an issue or a release asset. Limit release tags to trusted maintainers and review changes to code that runs with signing credentials.

A fork needs its own signing identity. Generate a new key using `npx tauri signer generate -w ~/.tauri/my-fork.key`, configure the corresponding public key and change the endpoint, download origin check, release script and tests to the fork's repository.

## Prepare a release

1. Update the version in `package.json`, `package-lock.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock` and `src-tauri/tauri.conf.json`. Use a stable semantic version higher than the previous release.
2. Run `npm ci`, `npm run check` and `npm run test:ui`. Exercise a real dictation on each target and review the changes.
3. Tag the reviewed commit with the matching version, for example `v0.1.6`. Create a draft with the locally signed assets or use the [desktop workflow](../.github/workflows/desktop.yml) with automatic signing enabled.
4. Inspect the draft. Check the installers, signatures, signed version and generated `latest.json`. Verify a test upgrade before publishing. An unpublished draft does not reach users.
5. Publish the release as the latest stable version. Confirm that [the update feed](https://github.com/itskabanov/tinyvoice/releases/latest/download/latest.json) and the URLs in it resolve without authentication.

Tauri updater signatures are separate from operating system code signing. The default macOS bundle uses an ad hoc signature. Clearly disclose the lack of notarization and Windows publisher signing in the release notes. Keep personal Apple Development builds local.

## Release assets

Build the Linux packages on Ubuntu 22.04. The desktop workflow checks the extracted AppImage executable and shared libraries for glibc requirements above 2.35. It then launches the AppImage without network access, using a fresh home directory and X11 display, and checks that the main window opens.

| Target in latest.json | Update package | New installation |
| --- | --- | --- |
| `darwin-aarch64` | `.app.tar.gz` | `.dmg` |
| `windows-x86_64-nsis` | NSIS `.exe` | NSIS `.exe` |
| `windows-x86_64-portable` | `_x64-portable.zip` | Extract ZIP into a writable folder |
| `linux-x86_64-appimage` | `.AppImage` | `.AppImage` |
| `linux-x86_64-deb` | `.deb` | `.deb` |
| `linux-x86_64-rpm` | `.rpm` | `.rpm` |

Each update package has an adjacent `.sig` file. The manifest embeds the contents of those files. The release script rejects missing targets, ambiguous packages, empty signatures and mismatched tags. Keep the installer-specific Linux target names so that each running installation receives its own format.

The portable ZIP contains `TinyVoice.exe`, `LICENSE` and `NOTICE`. Build it separately on Windows after the normal frontend and NSIS build, using the portable feature and the commands in the desktop workflow. Sign the ZIP itself. Check that an empty folder prompts for a language and that updating an existing copy preserves its sibling `data` directory.

## Local verification

With the signing environment variables available, run `npm run release -- --bundles app,dmg` on an Apple Silicon Mac. The isolated installation test below uses a disposable app directory. It rejects altered bytes, an inconsistent version and a release that is not newer. It then installs the signed package and compares the installed executable with the freshly built executable.

```sh
npm run test:upgrade
```

The local file covers one platform. Publish only the combined manifest containing all six targets.
