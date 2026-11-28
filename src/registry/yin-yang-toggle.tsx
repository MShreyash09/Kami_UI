"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export type Theme = "light" | "dark";

export interface YinYangToggleProps {
  /** The current theme. The dark half sits on the left in light mode and turns to the top-right in dark mode. */
  theme: Theme;
  /** Fires once, while the screen is fully covered. Apply the new theme here. */
  onThemeChange: (theme: Theme) => void;
  /** Playback speed multiplier. 2 = twice as fast. */
  speed?: number;
  /** Play the full-screen technique when switching. false switches the theme instantly. */
  transition?: boolean;
  /** Yin: the dark half, and the screen colour when switching to dark. */
  darkColor?: string;
  /** Yang: the light half, and the screen colour when switching to light. */
  lightColor?: string;
  className?: string;
}

type Cast = { to: Theme; x: number; y: number; r: number; phase: "spin" | "flood" };

// Timeline in ms at speed 1.
const T = { flood: 650, swap: 1200 };
const KANJI_FONT = "'Shippori Mincho', 'Noto Serif JP', serif";

/** A light and dark switch drawn as a yin-yang of two dragons. Each switch turns it half a revolution. */
export function YinYangToggle({
  theme,
  onThemeChange,
  speed = 1,
  transition = true,
  darkColor = "#0b0a10",
  lightColor = "#f6f1e6",
  className = "",
}: YinYangToggleProps) {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [cast, setCast] = useState<Cast | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const cb = useRef(onThemeChange);
  cb.current = onThemeChange;
  // Total half-turns, so the symbol always keeps spinning the same way instead of unwinding.
  const [turns, setTurns] = useState(theme === "dark" ? 1 : 0);
  // If the theme changes from elsewhere, turn to match it.
  useEffect(() => setTurns((t) => (t % 2 === (theme === "dark" ? 1 : 0) ? t : t + 1)), [theme]);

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
    if (cast) return;
    const to: Theme = theme === "dark" ? "light" : "dark";
    setTurns((t) => t + 1);
    if (reduce || !transition || !btn.current) return onThemeChange(to);
    const b = btn.current.getBoundingClientRect();
    const x = b.left + b.width / 2;
    const y = b.top + b.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    setCast({ to, x, y, r, phase: "spin" });
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms / speed));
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
  const dark = (cast?.to ?? theme) === "dark";

  return (
    <>
      <button
        ref={btn}
        type="button"
        role="switch"
        aria-checked={dark}
        aria-label="Dark mode"
        title={dark ? "陰 · Yin" : "陽 · Yang"}
        onClick={toggle}
        className={`relative size-12 shrink-0 rounded-full transition-[filter] duration-500 hover:scale-105 active:scale-95 ${className}`}
        style={{ filter: `drop-shadow(0 0 6px ${dark ? "#8b7bff88" : "#e7b54688"})` }}
      >
        <motion.span
          className="block size-full"
          initial={false}
          animate={{ rotate: turns * 180 }}
          transition={reduce ? { duration: 0 } : { duration: sec(700), ease: [0.65, 0, 0.35, 1] }}
        >
          <YinYang dark={darkColor} light={lightColor} className="size-full" />
        </motion.span>
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {cast && (
              <motion.div
                key="yinyang"
                role="status"
                aria-live="polite"
                className="fixed inset-0 z-[9999] cursor-pointer overflow-hidden"
                exit={{ opacity: 0 }}
                transition={{ duration: sec(450) }}
                onClick={() => finish(cast.to)}
              >
                <span className="sr-only">{cast.to === "dark" ? "Yin: switching to dark mode." : "Yang: switching to light mode."} Press Escape to skip.</span>
                <YinYangCast {...cast} sec={sec} dark={darkColor} light={lightColor} />
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

/** The symbol spins out of the button until it fills the screen, then the new theme's colour floods from the centre. */
function YinYangCast({ to, x, y, r, phase, sec, dark, light }: Cast & { sec: (ms: number) => number; dark: string; light: string }) {
  const size = r * 2.2;
  const target = to === "dark" ? dark : light;
  return (
    <>
      <motion.div
        aria-hidden
        className="absolute"
        style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
        initial={{ scale: 48 / size, rotate: 0 }}
        animate={{ scale: 1, rotate: 540 }}
        transition={{ duration: sec(T.swap), ease: [0.55, 0, 0.25, 1] }}
      >
        <YinYang dark={dark} light={light} className="size-full" />
      </motion.div>
      <motion.div
        aria-hidden
        className="absolute inset-0"
        style={{ background: target }}
        initial={{ clipPath: `circle(0px at ${x}px ${y}px)` }}
        animate={{ clipPath: `circle(${phase === "flood" ? r : 0}px at ${x}px ${y}px)` }}
        transition={{ duration: sec(T.swap - T.flood), ease: [0.7, 0, 0.2, 1] }}
      />
      <motion.span
        aria-hidden
        className="absolute left-1/2 top-1/2 font-extrabold leading-none"
        style={{
          x: "-50%",
          y: "-50%",
          fontFamily: KANJI_FONT,
          fontSize: "clamp(4rem, 14vw, 9rem)",
          color: to === "dark" ? light : dark,
          textShadow: `0 0 30px ${to === "dark" ? "#8b7bff" : "#e7b546"}`,
        }}
        initial={{ opacity: 0, scale: 1.6 }}
        animate={phase === "flood" ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.6 }}
        transition={{ duration: sec(300), ease: "easeOut" }}
      >
        {to === "dark" ? "陰" : "陽"}
      </motion.span>
    </>
  );
}

// The dark half: the left side, bulging into the lower right.
const YIN = "M0 -38A38 38 0 0 0 0 38A19 19 0 0 0 0 0A19 19 0 0 1 0 -38Z";
// A dragon coiled down the dark half, head up, wrapped round the light eye. Drawn again, turned 180°, in the light half.
type P = [number, number];
const SPINE: [P, P, P, P][] = [
  [[-26, -12], [-35, 0], [-30, 16], [-16, 26]],
  [[-16, 26], [-4, 34], [12, 30], [13, 18]],
  [[13, 18], [14, 10], [8, 6], [5, 9]],
];
const bez = ([a, b, c, d]: [P, P, P, P], t: number): P => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1].map((i) => k[0] * a[i] + k[1] * b[i] + k[2] * c[i] + k[3] * d[i]) as P;
};
const PTS: P[] = SPINE.flatMap((seg, j) => Array.from({ length: j ? 18 : 19 }, (_, i) => bez(seg, (i + (j ? 1 : 0)) / 18)));
const fmt = (p: P) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;

/** The body as a tapering ribbon with a saw-tooth crest on its back, plus the spine line for belly scales. */
const DRAGON = (() => {
  const n = PTS.length;
  const outer: P[] = [];
  const inner: P[] = [];
  const at = (i: number) => {
    const [x0, y0] = PTS[Math.max(0, i - 1)];
    const [x1, y1] = PTS[Math.min(n - 1, i + 1)];
    const l = Math.hypot(x1 - x0, y1 - y0) || 1;
    const t: P = [(x1 - x0) / l, (y1 - y0) / l];
    return { t, nrm: [-t[1], t[0]] as P, w: 6 * (1 - i / (n - 1)) + 0.4 };
  };
  PTS.forEach((p, i) => {
    const { t, nrm, w } = at(i);
    outer.push([p[0] + (nrm[0] * w) / 2, p[1] + (nrm[1] * w) / 2]);
    // Every other point grows a crest spike that leans back toward the tail.
    if (i % 2 && i < n * 0.85) {
      const h = w / 2 + w * 0.6 + 0.6;
      outer.push([p[0] + nrm[0] * h + t[0] * 0.9, p[1] + nrm[1] * h + t[1] * 0.9]);
    }
    inner.push([p[0] - (nrm[0] * w) / 2, p[1] - (nrm[1] * w) / 2]);
  });
  const body = `M${outer.map(fmt).join("L")}L${inner.reverse().map(fmt).join("L")}Z`;
  const scales = `M${PTS.slice(1, Math.floor(n * 0.75)).map(fmt).join("L")}`;
  // Legs on the belly side, a quarter and three fifths of the way down.
  const legs = [0.22, 0.58]
    .map((f) => {
      const i = Math.round(f * (n - 1));
      const { nrm, t, w } = at(i);
      const p = PTS[i];
      const knee: P = [p[0] - nrm[0] * (w / 2 + 2.2) - t[0] * 1.2, p[1] - nrm[1] * (w / 2 + 2.2) - t[1] * 1.2];
      const foot: P = [knee[0] + t[0] * 2, knee[1] + t[1] * 2];
      return `M${fmt(p)}L${fmt(knee)}L${fmt(foot)}M${fmt(knee)}l${(-nrm[0] * 1.4).toFixed(2)} ${(-nrm[1] * 1.4).toFixed(2)}`;
    })
    .join("");
  const { t } = at(0);
  return { body, scales, legs, head: `translate(${fmt(PTS[0])}) rotate(${((Math.atan2(-t[1], -t[0]) * 180) / Math.PI).toFixed(1)}) scale(1.35)` };
})();

/** One dragon. `bg` cuts the eye and belly scales out of it. */
function Dragon({ color, bg }: { color: string; bg: string }) {
  return (
    <g>
      <path d={DRAGON.body} fill={color} />
      <path d={DRAGON.scales} fill="none" stroke={bg} strokeWidth=".55" strokeDasharray=".7 1.3" strokeLinecap="round" />
      <path d={DRAGON.legs} fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Head, drawn facing +x: open jaws, horns swept back, a mane, and long whiskers */}
      <g transform={DRAGON.head}>
        <path fill={color} d="M-1 -2.8L4.5 -3.4L8.6 -2.2L6.2 -0.5L2 -0.2L6.4 1.1L7.6 2.7L2.6 2.9L-1 2.7Z" />
        <path fill={color} d="M-0.6 -2.6L-4.6 -4.6L-2.6 -1.4ZM-0.6 2.4L-4.4 4.2L-2.4 1.2ZM-2.6 -0.8L-6 0L-2.6 0.9Z" />
        <path fill="none" stroke={color} strokeLinecap="round" strokeWidth=".9" d="M1.6 -3L-2.2 -7.2M3 -3.2L0.6 -7.6" />
        <path fill="none" stroke={color} strokeLinecap="round" strokeWidth=".55" d="M7.4 -1.8Q10.6 -2.4 11.4 -5.6M6.8 2.2Q9.8 3.4 11.6 6" />
        <circle cx="3.6" cy="-2" r=".75" fill={bg} />
      </g>
    </g>
  );
}

/** Yin-yang of two dragons inside a ring of curling flame. Centred in a 100×100 box. */
export function YinYang({ dark = "#0b0a10", light = "#f6f1e6", className = "" }: { dark?: string; light?: string; className?: string }) {
  return (
    <svg viewBox="-54 -54 108 108" className={className} aria-hidden>
      <g fill={dark}>
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} transform={`rotate(${(i * 360) / 14})`} d="M-3 -42C-7 -48 -2 -53 5 -51C1 -50 0 -48 3 -45C1 -44 -1 -43.5 -3 -42Z" />
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} transform={`rotate(${(i * 360) / 14 + 12})`} cy="-47" r="1.3" />
        ))}
      </g>
      <circle r="42" fill={light} stroke={dark} strokeWidth="2.5" />
      <circle r="38" fill={light} />
      <path d={YIN} fill={dark} />
      <Dragon color={light} bg={dark} />
      <g transform="rotate(180)">
        <Dragon color={dark} bg={light} />
      </g>
      <circle cy="19" r="4.5" fill={light} />
      <circle cy="-19" r="4.5" fill={dark} />
    </svg>
  );
}
