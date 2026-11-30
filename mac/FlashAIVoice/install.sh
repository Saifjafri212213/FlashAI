#!/bin/sh
set -eu
cd "$(dirname "$0")"
dest="$HOME/Applications/FlashAI Voice.app"
if [ -e "$dest" ] && [ "$(defaults read "$dest/Contents/Info" CFBundleIdentifier 2>/dev/null || true)" != local.flashai.voice ]; then
  echo "Another app already occupies $dest" >&2
  exit 1
fi
sh ./build.sh
mkdir -p "$HOME/Applications"
ditto --noextattr "$PWD/build/FlashAI Voice.app" "$dest"
codesign --verify "$dest"
open "$dest"
