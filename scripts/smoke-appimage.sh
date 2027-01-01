#!/usr/bin/env bash
set -euo pipefail

# Run without FUSE, just as the catalog can on a headless runner.
"${1:?Pass the AppImage path}" --appimage-extract-and-run &
app=$!
trap 'kill "$app" 2>/dev/null || true' EXIT

# The main window stays hidden until the webview calls ready().
for _ in {1..60}; do
  kill -0 "$app"
  if xdotool search --onlyvisible --name '^TinyVoice$' >/dev/null; then
    # Give the offline update check time to fall through to dictation.
    sleep 6
    kill -0 "$app"
    xdotool search --onlyvisible --name '^TinyVoice$' >/dev/null
    echo 'TinyVoice opened its main window offline.'
    exit 0
  fi
  sleep 0.5
done
echo 'No visible TinyVoice window within 30 seconds.' >&2
exit 1
