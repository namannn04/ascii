#!/usr/bin/env bash
set -e
node scripts/music.ts "ascii"
npx remotion render src/index.ts "ascii" "out/ascii.mp4" --log=error
echo "Done → out/ascii.mp4"
