import { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { C, fonts } from "../theme";
import { HEIGHT, WIDTH } from "../timeline";
import { useBeat } from "../lib/beat";
import { clamp, ease, hash, progress, pulse } from "../lib/motion";
import { drawBrand, px, useMask } from "../lib/mask";
import { EffectFrame } from "../components/EffectFrame";

const CW = 12;
const CH = 20;
const COLS = Math.floor(WIDTH / CW);
const ROWS = Math.floor(HEIGHT / CH);
const RAMP = " .:-=+*#%@";
const NOISE = "アイウエオカキクケコ0123456789<>/{}[]#$%&";

const Scene = () => {
  const b = useBeat();
  const ref = useRef<HTMLCanvasElement>(null);
  const img = useMask("ascii", (ctx) => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    drawBrand(ctx, { logoY: 380, size: 480, textY: 840, textSize: 210 });
  });
  const cells = useMemo(() => {
    if (!img) return [];
    const out = [];
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        let R = 0, G = 0, B = 0, n = 0;
        for (let dy = 2; dy < CH; dy += 6)
          for (let dx = 2; dx < CW; dx += 4) {
            const p = px(img, c * CW + dx, r * CH + dy);
            R += p[0]; G += p[1]; B += p[2]; n++;
          }
        R /= n; G /= n; B /= n;
        out.push({ c, r, lum: Math.max(R, G, B) / 255, color: `rgb(${Math.round(R)},${Math.round(G)},${Math.round(B)})` });
      }
    return out;
  }, [img]);

  useLayoutEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    ctx.fillStyle = C.ink;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.font = `700 ${CH - 3}px "${fonts.mono}"`;
    ctx.textBaseline = "top";
    const tick = Math.floor(b * 12);
    const binary = ease.inOutCubic(progress(b, 12, 12.4)) * (1 - ease.inOutCubic(progress(b, 13.6, 14)));
    const ripples = [6, 7, 8, 9, 10, 11].filter((at) => b >= at);
    const batches = new Map<string, number[]>();
    const glyphs: string[] = [];
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const colSeed = hash(cell.c * 7.13);
      // matrix rain: each column has a falling head
      const start = colSeed * 2.5;
      const head = (b - start) * 24 - cell.r; // rows behind the head
      const inTrail = head > 0 && head < 14;
      const revealed = b > 3 && head > 0 && (b - start) * 24 > cell.r && b > 3 + (cell.r / ROWS) * 2.5 * colSeed;
      let ch = "";
      let color = "";
      if (revealed && cell.lum > 0.12) {
        const scrambling = b < 6 && hash(i + tick) < 0.3;
        let level = Math.floor(cell.lum * (RAMP.length - 1));
        const d = Math.hypot(cell.c * CW - WIDTH / 2, cell.r * CH - HEIGHT / 2);
        for (const at of ripples) if (Math.abs(d - (b - at) * 1300) < 60) level = RAMP.length - 1;
        if (hash(i * 3.1 + tick) < 0.04) level = Math.max(1, level - 1);
        ch = scrambling ? NOISE[Math.floor(hash(i + tick * 1.7) * NOISE.length)] : RAMP[level];
        if (binary > 0 && hash(i * 1.7) < binary) ch = hash(i + tick) > 0.5 ? "1" : "0";
        color = cell.color;
      } else if (inTrail && b < 7) {
        ch = NOISE[Math.floor(hash(i + tick * 0.7) * NOISE.length)];
        const fade = 1 - head / 14;
        color = head < 1 ? "#e6fffb" : `rgba(25,179,191,${(0.15 + 0.6 * fade) * clamp(7 - b)})`;
      } else if (b < 4 && hash(i * 9.7 + Math.floor(b * 3)) < 0.015) {
        ch = NOISE[Math.floor(hash(i) * NOISE.length)];
        color = "rgba(25,179,191,0.25)";
      }
      if (!ch || ch === " ") continue;
      const idx = glyphs.length;
      glyphs.push(ch);
      const list = batches.get(color) ?? [];
      list.push(cell.c * CW, cell.r * CH, idx);
      batches.set(color, list);
    }
    batches.forEach((list, color) => {
      ctx.fillStyle = color;
      for (let k = 0; k < list.length; k += 3) ctx.fillText(glyphs[list[k + 2]], list[k], list[k + 1]);
    });
  }, [b, cells]);

  const prompt = "> learn --connect --grow";
  const typed = Math.max(0, Math.min(prompt.length, Math.floor((b - 14) * 24)));
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{ position: "absolute" }} />
      <div style={{ position: "absolute", left: 0, width: "100%", top: 960, textAlign: "center", fontFamily: fonts.mono, fontSize: 30, color: C.teal, whiteSpace: "pre", textShadow: `0 0 12px ${C.teal}`, opacity: b > 14 ? 1 : 0 }}>
        {prompt.slice(0, typed)}
        <span style={{ opacity: Math.floor(b * 4) % 2 ? 1 : 0.2 }}>█</span>
      </div>
      <AbsoluteFill style={{ background: `radial-gradient(circle, rgba(25,179,191,${0.05 + 0.08 * pulse(b, Math.floor(b), 0.3)}), transparent 60%)` }} />
    </AbsoluteFill>
  );
};

export const Ascii = () => (
  <EffectFrame id="ascii">
    <Scene />
  </EffectFrame>
);
