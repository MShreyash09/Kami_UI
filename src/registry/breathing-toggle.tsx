"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export type Theme = "light" | "dark";

export interface BreathingToggleProps {
  /** The current theme. Light shows the sun in a ring of red flame, dark shows the moon under dark flames. */
  theme: Theme;
  /** Fires once, while the screen is fully covered. Apply the new theme here. */
  onThemeChange: (theme: Theme) => void;
  /** Playback speed multiplier. 2 = twice as fast. */
  speed?: number;
  /** Play the full-screen technique when switching. false switches the theme instantly. */
  transition?: boolean;
  className?: string;
}

type Cast = { to: Theme; x: number; y: number; phase: "charge" | "strike" | "flood" };

// Timeline in ms at speed 1.
const T = { strike: 300, flood: 800, swap: 1400 };
const KANJI_FONT = "'Shippori Mincho', 'Noto Serif JP', serif";

const SUN_FLAMES = ["#c1121f", "#ff5a1f", "#ffb020"];
const MOON_FLAMES = ["#12041f", "#4b1580", "#9d6bdf"];

/** A theme toggle in two breathing styles: Sun Breathing (日の呼吸) burns in the light, Moon Breathing (月の呼吸) slashes in the dark. */
export function BreathingToggle({ theme, onThemeChange, speed = 1, transition = true, className = "" }: BreathingToggleProps) {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [cast, setCast] = useState<Cast | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const cb = useRef(onThemeChange);
  cb.current = onThemeChange;

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clear, []);

  // Clearing timers first means the swap fires exactly once, skipped or not.
  const finish = (to: Theme) => {
    clear();
    cb.current(to);
    setCast(null);
  };

  const toggle = () => {
    const to: Theme = theme === "dark" ? "light" : "dark";
    if (cast) return;
    if (reduce || !transition || !btn.current) return onThemeChange(to);
    const b = btn.current.getBoundingClientRect();
    setCast({ to, x: b.left + b.width / 2, y: b.top + b.height / 2, phase: "charge" });
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms / speed));
    at(T.strike, () => setCast((c) => c && { ...c, phase: "strike" }));
    at(T.flood, () => setCast((c) => c && { ...c, phase: "flood" }));
    at(T.swap, () => finish(to));
  };

  useEffect(() => {
    if (!cast) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && finish(cast.to);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cast?.to]);

  const sec = (ms: number) => ms / 1000 / speed;
  // The icon turns into the target form as soon as the technique starts.
  const dark = (cast?.to ?? theme) === "dark";

  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={toggle}
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        title={dark ? "月の呼吸 · Moon Breathing" : "日の呼吸 · Sun Breathing"}
        className={`relative grid size-12 shrink-0 place-items-center rounded-full transition-[background,box-shadow] duration-500 hover:scale-105 active:scale-95 ${className}`}
        style={{
          background: dark ? "radial-gradient(circle, #241338, #0b0614)" : "radial-gradient(circle, #fff6e6, #ffe1c2)",
          boxShadow: dark ? "0 0 18px -4px #9d6bdf" : "0 0 18px -4px #ff5a1f",
        }}
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={dark ? "moon" : "sun"}
            className="absolute inset-0 grid place-items-center"
            initial={{ opacity: 0, scale: 0.3, rotate: dark ? -120 : 120 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.3, rotate: dark ? 120 : -120 }}
            transition={{ duration: sec(450), ease: [0.65, 0, 0.35, 1] }}
          >
            {dark ? <MoonEmblem className="size-12" /> : <SunEmblem className="size-12" />}
          </motion.span>
        </AnimatePresence>
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {cast && (
              <motion.div
                key="breath"
                role="status"
                aria-live="polite"
                className="fixed inset-0 z-[9999] cursor-pointer overflow-hidden"
                exit={{ opacity: 0 }}
                transition={{ duration: sec(450) }}
                onClick={() => finish(cast.to)}
              >
                <span className="sr-only">
                  {cast.to === "light" ? "Sun Breathing: switching to light mode." : "Moon Breathing: switching to dark mode."} Press Escape to
                  skip.
                </span>
                {cast.to === "light" ? <SunCast {...cast} sec={sec} /> : <MoonCast {...cast} sec={sec} />}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

/* ───────────────────────── Flames ───────────────────────── */

// One curling flame tongue pointing up, its base at radius 20 of a -50..50 box.
const TONGUE = "M-6 -20 Q-10 -30 -3 -38 Q1 -45 6 -48 Q1 -40 4 -33 Q7 -26 6 -20 Z";

/** A ring of curling flame tongues in three layers (outer, middle, core). Slowly turns and flickers. */
export function FlameRing({ colors, count = 12, spin = 10 }: { colors: string[]; count?: number; spin?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.g animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: spin, repeat: Infinity, ease: "linear" }}>
      <circle r="50" fill="none" />
      {colors.map((c, li) => (
        <motion.g
          key={c}
          fill={c}
          animate={reduce ? undefined : { scale: [1, 1.07, 0.95, 1] }}
          transition={{ duration: 0.6 + li * 0.17, repeat: Infinity, ease: "easeInOut" }}
        >
          <circle r="50" fill="none" />
          {Array.from({ length: count }, (_, i) => (
            <path key={i} transform={`rotate(${(i * 360) / count + (li * 180) / count}) scale(${1 - li * 0.17})`} d={TONGUE} />
          ))}
        </motion.g>
      ))}
    </motion.g>
  );
}

/** Hinokami Kagura: the sun inside a ring of red flame. */
export function SunEmblem({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={{ overflow: "visible" }} aria-hidden>
      <defs>
        <radialGradient id={`sun-${id}`}>
          <stop offset="0" stopColor="#fffbe0" />
          <stop offset=".55" stopColor="#ffd23f" />
          <stop offset="1" stopColor="#ff8c1a" />
        </radialGradient>
      </defs>
      <FlameRing colors={SUN_FLAMES} />
      <circle r="19" fill="none" stroke="#8a0a14" strokeWidth="2" />
      <circle r="17" fill={`url(#sun-${id})`} style={{ filter: "drop-shadow(0 0 4px #ffb020)" }} />
    </svg>
  );
}

/** Moon Breathing: a pale moon with dark flames licking over its edge and small crescents orbiting. */
export function MoonEmblem({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={{ overflow: "visible" }} aria-hidden>
      <defs>
        <radialGradient id={`moon-${id}`} cx=".4" cy=".35">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset=".6" stopColor="#e9d8a6" />
          <stop offset="1" stopColor="#b69ad6" />
        </radialGradient>
      </defs>
      <FlameRing colors={MOON_FLAMES} spin={16} />
      <circle r="18" fill={`url(#moon-${id})`} style={{ filter: "drop-shadow(0 0 4px #9d6bdf)" }} />
      <g fill="#6b4f8f" opacity=".2">
        <circle cx="-6" cy="-4" r="4" />
        <circle cx="6" cy="6" r="3" />
        <circle cx="4" cy="-9" r="2" />
      </g>
      {/* Dark flames over the moon */}
      <g opacity=".6" transform="scale(0.7)">
        <FlameRing colors={[MOON_FLAMES[0]]} count={9} spin={12} />
      </g>
      <motion.g animate={reduce ? undefined : { rotate: -360 }} transition={{ duration: 6, repeat: Infinity, ease: "linear" }}>
        <circle r="50" fill="none" />
        <path d={CRESCENT} transform="translate(0 -42) scale(5) rotate(-30)" fill="#d9b8ff" />
        <path d={CRESCENT} transform="translate(36 22) scale(3.5) rotate(60)" fill="#d9b8ff" />
      </motion.g>
    </svg>
  );
}

/* ───────────────────────── Casts ───────────────────────── */

type CastProps = Cast & { sec: (ms: number) => number };

/** Darkness or daylight flooding out in a circle from (x, y). */
function Flood({ x, y, background, sec }: { x: number; y: number; background: string; sec: (ms: number) => number }) {
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  return (
    <motion.div
      aria-hidden
      className="absolute inset-0"
      style={{ background }}
      initial={{ clipPath: `circle(0px at ${x}px ${y}px)` }}
      animate={{ clipPath: `circle(${r}px at ${x}px ${y}px)` }}
      transition={{ duration: sec(T.swap - T.flood), ease: [0.7, 0, 0.2, 1] }}
    />
  );
}

function Name({ kanji, en, color, ink, glow }: { kanji: string; en: string; color: string; ink: string; glow: string }) {
  return (
    <motion.div
      aria-hidden
      className="absolute right-[6vw] top-1/2 flex -translate-y-1/2 items-start gap-3"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <span className="font-mono text-xs uppercase [writing-mode:vertical-rl]" style={{ color: ink, letterSpacing: "0.4em" }}>
        {en}
      </span>
      <span
        className="font-extrabold leading-none [writing-mode:vertical-rl]"
        style={{
          color,
          fontFamily: KANJI_FONT,
          fontSize: "clamp(2rem, 6vw, 4.5rem)",
          // Ink outline keeps it readable over both the old and the new background.
          WebkitTextStroke: `5px ${ink}`,
          paintOrder: "stroke fill",
          textShadow: `0 0 24px ${glow}`,
        }}
      >
        {kanji}
      </span>
    </motion.div>
  );
}

/** Hinokami Kagura: a circle of fire is danced around the screen, then bursts into daylight. */
function SunCast({ x, y, phase, sec }: CastProps) {
  const cx = innerWidth / 2;
  const cy = innerHeight / 2;
  const arc = Math.min(innerWidth, innerHeight) * 0.34;
  const R = Math.hypot(cx, cy);
  const struck = phase !== "charge";
  return (
    <>
      <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(circle at ${x}px ${y}px, #ff5a1f55, transparent 40%)` }} />

      {/* The Dance: a ring of fire drawn around the centre */}
      {struck && (
        <svg aria-hidden className="absolute inset-0 size-full" style={{ filter: "drop-shadow(0 0 14px #ff5a1f)" }}>
          {[
            { w: 34, c: "#c1121f" },
            { w: 18, c: "#ff8a1f" },
            { w: 6, c: "#fff1b8" },
          ].map((s) => (
            <motion.circle
              key={s.c}
              cx={cx}
              cy={cy}
              r={arc}
              fill="none"
              stroke={s.c}
              strokeWidth={s.w}
              strokeLinecap="round"
              transform={`rotate(-110 ${cx} ${cy})`}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: sec(450), ease: [0.6, 0, 0.3, 1] }}
            />
          ))}
        </svg>
      )}

      {phase === "flood" && (
        <>
          <Flood x={cx} y={cy} sec={sec} background={`radial-gradient(circle at ${cx}px ${cy}px, #fffdf3 0%, #fff1d6 45%, #ffc27a 100%)`} />
          {/* The flames at the burst's leading edge */}
          <motion.svg
            aria-hidden
            viewBox="-50 -50 100 100"
            className="absolute"
            style={{ left: cx - R * 1.1, top: cy - R * 1.1, width: R * 2.2, height: R * 2.2, overflow: "visible" }}
            initial={{ scale: arc / R, opacity: 1 }}
            animate={{ scale: 1.15, opacity: [1, 1, 0] }}
            transition={{ duration: sec(T.swap - T.flood), ease: [0.7, 0, 0.2, 1] }}
          >
            <FlameRing colors={SUN_FLAMES} count={28} spin={4} />
          </motion.svg>
        </>
      )}

      <Name kanji="日の呼吸" en="Sun Breathing" color="#ffe7a3" ink="#9b0d18" glow="#ff5a1f" />
    </>
  );
}

/** Moon Breathing: crescent slashes scattered with tiny moons, then night floods out from the button. */
function MoonCast({ x, y, phase, sec }: CastProps) {
  const cuts = useMemo(() => slashes(innerWidth, innerHeight), []);
  const struck = phase !== "charge";
  return (
    <>
      <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(circle at ${x}px ${y}px, #4b158055, transparent 40%)` }} />
      {phase === "flood" && <Flood x={x} y={y} sec={sec} background={`radial-gradient(circle at ${x}px ${y}px, #2a1145 0%, #0d0619 50%, #05020a 100%)`} />}

      {struck && (
        <svg aria-hidden className="absolute inset-0 size-full" style={{ filter: "drop-shadow(0 0 10px #9d6bdf)" }}>
          {cuts.map((c, i) => (
            <g key={i}>
              <motion.path
                d={c.body}
                fill="#7b3fc4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.9 }}
                transition={{ delay: sec(i * 90 + 80), duration: sec(120) }}
              />
              <motion.path
                d={c.edge}
                fill="none"
                stroke="#f1e4ff"
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: sec(i * 90), duration: sec(160), ease: "easeOut" }}
              />
              {c.moons.map((m, j) => (
                <motion.path
                  key={j}
                  d={CRESCENT}
                  fill="#d9b8ff"
                  transform={`translate(${m.x} ${m.y}) rotate(${m.rot}) scale(${m.size})`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0.8] }}
                  transition={{ delay: sec(i * 90 + 150 + j * 25), duration: sec(250) }}
                />
              ))}
            </g>
          ))}
        </svg>
      )}

      <Name kanji="月の呼吸" en="Moon Breathing" color="#f1e4ff" ink="#3b0f6b" glow="#9d6bdf" />
    </>
  );
}

/** A small crescent moon centred on 0,0 with radius 1. */
const CRESCENT = "M-0.6 -0.8 A1 1 0 1 1 -0.6 0.8 A0.85 0.85 0 1 0 -0.6 -0.8 Z";

/** Random crescent-shaped sword trails across the screen, each strewn with small moons. */
function slashes(w: number, h: number) {
  const pt = (p: number[]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  return Array.from({ length: 5 }, () => {
    const L = Math.min(w, h) * (0.7 + Math.random() * 0.5);
    const cx = w * (0.2 + Math.random() * 0.6);
    const cy = h * (0.2 + Math.random() * 0.6);
    const a = Math.random() * Math.PI;
    const [dx, dy] = [(Math.cos(a) * L) / 2, (Math.sin(a) * L) / 2];
    const bend = Math.random() < 0.5 ? -1 : 1;
    const [nx, ny] = [-Math.sin(a) * bend, Math.cos(a) * bend];
    const A = [cx - dx, cy - dy];
    const B = [cx + dx, cy + dy];
    const c1 = [cx + nx * L * 0.22, cy + ny * L * 0.22];
    const c2 = [cx + nx * L * 0.15, cy + ny * L * 0.15];
    const mid = [(c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2];
    const moons = Array.from({ length: 8 }, () => {
      const t = 0.1 + Math.random() * 0.8;
      const u = 1 - t;
      const off = (Math.random() - 0.5) * L * 0.14;
      return {
        x: u * u * A[0] + 2 * u * t * mid[0] + t * t * B[0] + nx * off,
        y: u * u * A[1] + 2 * u * t * mid[1] + t * t * B[1] + ny * off,
        size: 5 + Math.random() * 16,
        rot: Math.random() * 360,
      };
    });
    return {
      body: `M${pt(A)}Q${pt(c1)} ${pt(B)}Q${pt(c2)} ${pt(A)}Z`,
      edge: `M${pt(A)}Q${pt(c1)} ${pt(B)}`,
      moons,
    };
  });
}
