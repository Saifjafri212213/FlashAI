#!/bin/sh
set -eu
cd "$(dirname "$0")"

output="$PWD/build/FlashAI Voice.app"
stage="$(mktemp -d "${TMPDIR:-/tmp}/flashai-build.XXXXXX")"
trap 'rm -rf "$stage"' EXIT
app="$stage/FlashAI Voice.app"
mkdir -p "$app/Contents/MacOS"
mkdir -p "$PWD/build/module-cache"
cp Info.plist "$app/Contents/Info.plist"
project_root="$(cd ../.. && pwd -P)"
node_path="$(command -v node)"
/usr/libexec/PlistBuddy -c "Add :FlashAIProjectRoot string $project_root" "$app/Contents/Info.plist"
/usr/libexec/PlistBuddy -c "Add :FlashAINodePath string $node_path" "$app/Contents/Info.plist"
xcrun swiftc -module-cache-path "$PWD/build/module-cache" -O Conversation.swift LocalServer.swift AssistantPanel.swift main.swift -o "$app/Contents/MacOS/FlashAIVoice"
xattr -cr "$app" 2>/dev/null || true
codesign --force --sign - "$app"
codesign --verify "$app"
ditto --noextattr "$app" "$output"
codesign --verify "$output"
printf 'Built %s\nOpen it, then choose Start Listening from the FlashAI menu bar icon.\n' "$output"
