# ascii

> Matrix-style ASCII art logo reveal built with Remotion.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Remotion](https://img.shields.io/badge/Remotion-4.0-blue?style=flat)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)

## Overview

Characters rain down the screen in the style of the Matrix digital rain, then lock into ASCII art that spells out the Geek Room logo. The rain transitions to binary before a monospace terminal types out `> learn --connect --grow`. Each column has an independent speed and phase driven by a seeded PRNG.

**Output:** `1920 × 1080 · 60 fps · 8 s · stereo WAV audio`

## Effect breakdown

| Beat | Event |
|------|-------|
| 0–6  | Character rain — random ASCII, full columns |
| 6    | Impact — rain freezes, logo columns lock |
| 6–8  | Logo ASCII art holds |
| 8–12 | Transition to binary (0/1) rain |
| 12   | Impact — terminal cursor appears |
| 12–16| `> learn --connect --grow` types out; outro stab |

## Tech stack

- **[Remotion](https://remotion.dev)** v4 — frame-accurate React video
- **React 19** + **TypeScript**
- Canvas glyph renderer — JetBrains Mono, per-cell colour driven by logo mask
- Seeded PRNG (`mulberry32`) for deterministic column phases
- Beat-synced timing via `useBeat` context
- Synthesised audio (`scripts/music.ts`) — no external samples

## Getting started

```bash
npm install
npm run studio
```

## Render

```bash
bash scripts/render-all.sh
# output → out/ascii.mp4
```

## Project structure

```
src/
  effects/Ascii.tsx   # rain renderer + logo lock + terminal
  lib/                # beat context, motion easings, rng
  timeline.ts
scripts/
  music.ts
  render-all.sh
```

## License

MIT
