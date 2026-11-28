"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export type Theme = "light" | "dark";

export interface RasenganChidoriToggleProps {
  /** The current theme. */
  theme: Theme;
  /** Fires once, while the screen is fully covered. Apply the new theme here. */
  onThemeChange: (theme: Theme) => void;
  /** Playback speed multiplier. 2 = twice as fast. */
  speed?: number;
  /** Play the full-screen technique when switching. false switches the theme instantly. */
  transition?: boolean;
  /** Rasengan chakra colour (dark → light). */
  rasenganColor?: string;
  /** Black Chidori glow colour (light → dark). */
  chidoriColor?: string;
  className?: string;
}

type Cast = { jutsu: "rasengan" | "chidori"; to: Theme; x: number; y: number; r: number; phase: "charge" | "burst" };

// Timeline in ms at speed 1.
const T = { burst: 650, swap: 1150 };
const SPHERE = 180;
const KANJI_FONT = "'Shippori Mincho', 'Noto Serif JP', serif";

export function RasenganChidoriToggle({
  theme,
  onThemeChange,
  speed = 1,
  transition = true,
  rasenganColor = "#4cc9ff",
  chidoriColor = "#9d4dff",
  className = "",
}: RasenganChidoriToggleProps) {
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

  // Clearing timers first means the swap can only ever fire once, skipped or not.
  const finish = (to: Theme) => {
    clear();
    cb.current(to);
    setCast(null);
  };

  const toggle = () => {
    const to: Theme = theme === "dark" ? "light" : "dark";
    if (cast) return;
    if (reduce || !transition || !btn.current) return onThemeChange(to);

    // Burst from where the knob lands: right end for dark, left end for light.
    const b = btn.current.getBoundingClientRect();
    const x = to === "dark" ? b.right - b.height / 2 : b.left + b.height / 2;
    const y = b.top + b.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    setCast({ jutsu: theme === "dark" ? "rasengan" : "chidori", to, x, y, r, phase: "charge" });

    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms / speed));
    at(T.burst, () => setCast((c) => c && { ...c, phase: "burst" }));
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
  // The knob jumps to the target as soon as the jutsu starts, so it slides while the burst charges.
  const dark = (cast?.to ?? theme) === "dark";
  const knob = { duration: sec(450), ease: [0.65, 0, 0.35, 1] as const };

  return (
    <>
      <button
        ref={btn}
        type="button"
        role="switch"
        aria-checked={dark}
        aria-label="Dark mode"
        title={dark ? "Rasengan: light mode" : "Chidori: dark mode"}
        onClick={toggle}
        className={`relative h-10 w-20 shrink-0 rounded-full p-1 transition-[background,box-shadow] duration-500 active:scale-95 ${className}`}
        style={{
          background: dark
            ? "linear-gradient(135deg, #2a0a4a 0%, #120420 55%, #050008 100%)"
            : "linear-gradient(135deg, #7ef0c0 0%, #6cc3d6 50%, #5b8def 100%)",
          boxShadow: `inset 0 2px 6px rgb(0 0 0 / .25), 0 0 22px -6px ${dark ? chidoriColor : rasenganColor}`,
        }}
      >
        <motion.span
          className="relative block size-8 rounded-full shadow-[0_6px_12px_-2px_rgb(0_0_0/.45)]"
          initial={false}
          animate={{ x: dark ? 40 : 0, background: dark ? "#0a0014" : "#ffffff" }}
          transition={knob}
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={dark ? "chidori" : "rasengan"}
              className="absolute inset-0 grid place-items-center"
              initial={{ opacity: 0, scale: 0.2, rotate: dark ? -180 : 180 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.2, rotate: dark ? 180 : -180 }}
              transition={knob}
            >
              {dark ? (
                <ChidoriOrb color={chidoriColor} className="size-8" />
              ) : (
                <Rasengan color={rasenganColor} className="size-7" />
              )}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {cast && (
              <motion.div
                key="jutsu"
                role="status"
                aria-live="polite"
                className="fixed inset-0 z-[9999] cursor-pointer overflow-hidden"
                exit={{ opacity: 0 }}
                transition={{ duration: sec(450) }}
                onClick={() => finish(cast.to)}
              >
                <span className="sr-only">
                  {cast.jutsu === "rasengan" ? "Rasengan: switching to light mode." : "Chidori: switching to dark mode."} Press Escape to
                  skip.
                </span>
                {cast.jutsu === "rasengan" ? (
                  <RasenganCast {...cast} color={rasenganColor} sec={sec} />
                ) : (
                  <ChidoriCast {...cast} color={chidoriColor} sec={sec} />
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

type CastProps = Cast & { color: string; sec: (ms: number) => number };

/** Light floods outward from a circle at the origin. */
function Flood({ x, y, r, phase, background, sec }: CastProps & { background: string }) {
  return (
    <motion.div
      aria-hidden
      className="absolute inset-0"
      style={{ background }}
      initial={{ clipPath: `circle(0px at ${x}px ${y}px)` }}
      animate={{ clipPath: `circle(${phase === "burst" ? r : 0}px at ${x}px ${y}px)` }}
      transition={{ duration: sec(T.swap - T.burst), ease: [0.7, 0, 0.2, 1] }}
    />
  );
}

/** The technique's name, stamped beside the origin on the side facing the screen centre. */
function Sigil({ x, y, children, color, glow }: { x: number; y: number; children: ReactNode; color: string; glow: string }) {
  const right = x < innerWidth / 2;
  return (
    <motion.span
      aria-hidden
      className="absolute whitespace-nowrap font-extrabold leading-none"
      style={{
        left: x,
        top: Math.max(y, 60),
        x: right ? SPHERE / 2 + 16 : `calc(-100% - ${SPHERE / 2 + 16}px)`,
        y: "-50%",
        fontFamily: KANJI_FONT,
        fontSize: "clamp(2rem, 6vw, 4rem)",
        color,
        textShadow: `0 0 24px ${glow}`,
      }}
      initial={{ opacity: 0, scale: 1.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {children}
    </motion.span>
  );
}

function RasenganCast(p: CastProps) {
  const { x, y, r, phase, color, sec } = p;
  const burst = phase === "burst";
  return (
    <>
      <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(circle at ${x}px ${y}px, ${color}40, transparent 45%)` }} />
      <Flood {...p} background={`radial-gradient(circle at ${x}px ${y}px, #fff 0%, #eef9ff 45%, ${color} 160%)`} />
      <motion.div
        aria-hidden
        className="absolute"
        style={{ left: x - SPHERE / 2, top: y - SPHERE / 2, width: SPHERE, height: SPHERE }}
        initial={{ scale: 0.15, opacity: 0 }}
        animate={burst ? { scale: (r * 2.2) / SPHERE, opacity: [1, 1, 0] } : { scale: 1, opacity: 1 }}
        transition={burst ? { duration: sec(T.swap - T.burst), ease: [0.7, 0, 0.9, 0.4] } : { duration: sec(T.burst), ease: [0.16, 1, 0.3, 1] }}
      >
        <Rasengan color={color} className="size-full" />
      </motion.div>
      {!burst && (
        <Sigil x={x} y={y} color="#fff" glow={color}>
          螺旋丸
        </Sigil>
      )}
    </>
  );
}

function ChidoriCast(p: CastProps) {
  const { x, y, r, phase, color, sec } = p;
  const burst = phase === "burst";
  return (
    <>
      <Flood {...p} background={`radial-gradient(circle at ${x}px ${y}px, #22073d 0%, #08040f 40%, #000 100%)`} />
      <motion.svg
        aria-hidden
        className="absolute inset-0 size-full overflow-visible"
        style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        // Crackling makes the whole frame jitter, like the air is being torn.
        animate={{ x: [0, -3, 2, -2, 3, 0], y: [0, 2, -3, 1, -1, 0] }}
        transition={{ duration: 0.18, repeat: Infinity }}
      >
        <g transform={`translate(${x} ${y})`}>
          <motion.circle
            r="26"
            fill="#0a0014"
            stroke={color}
            strokeWidth="2"
            initial={{ scale: 0 }}
            animate={{ scale: burst ? 2 : [1, 1.25, 0.9, 1.15] }}
            transition={{ duration: sec(burst ? 300 : T.burst) }}
          />
          <ChidoriBolts count={burst ? 16 : 10} reach={burst ? r : 120} width={burst ? 3.5 : 2.5} color={color} />
        </g>
      </motion.svg>
      {!burst && (
        <Sigil x={x} y={y} color="#0a0014" glow={color}>
          千鳥
        </Sigil>
      )}
    </>
  );
}

/** Ticks every `ms` so the lightning can be redrawn. Stops when motion is reduced. */
function useCrackle(ms: number) {
  const reduce = useReducedMotion();
  const [k, setK] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setK((v) => v + 1), ms);
    return () => clearInterval(id);
  }, [ms, reduce]);
  return k;
}

/** A jagged bolt from 0,0 out to `len`, with one forked branch. */
function lightning(angle: number, len: number, segs = 7, fork = true): string {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const pts: [number, number][] = [[0, 0]];
  for (let i = 1; i <= segs; i++) {
    const d = (len * i) / segs;
    const j = (Math.random() - 0.5) * (len / segs) * 1.4;
    pts.push([cos * d - sin * j, sin * d + cos * j]);
  }
  let d = "M" + pts.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L");
  if (fork) {
    const [fx, fy] = pts[Math.floor(segs / 2)];
    const branch = lightning(angle + (Math.random() < 0.5 ? -0.7 : 0.7), len * 0.35, 3, false);
    d += " " + branch.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (_, a, b) => `${(+a + fx).toFixed(1)} ${(+b + fy).toFixed(1)}`);
  }
  return d;
}

/** Black lightning with a coloured glow, redrawn every frame of the crackle. Centred on 0,0. */
export function ChidoriBolts({
  count = 8,
  reach = 60,
  width = 2,
  color = "#9d4dff",
  interval = 70,
}: {
  count?: number;
  reach?: number;
  width?: number;
  color?: string;
  interval?: number;
}) {
  const k = useCrackle(interval);
  const paths = useMemo(
    () =>
      Array.from({ length: count }, (_, i) =>
        lightning(((i + Math.random() * 0.8) / count) * Math.PI * 2, reach * (0.55 + Math.random() * 0.45)),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [k, count, reach],
  );
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {paths.map((d, i) => (
        <g key={i}>
          <path d={d} stroke={color} strokeWidth={width * 2.6} opacity=".55" />
          <path d={d} stroke="#050008" strokeWidth={width} />
        </g>
      ))}
    </g>
  );
}

/** Small crackling Black Chidori, used as the light-mode button icon. */
export function ChidoriOrb({ color = "#9d4dff", className = "" }: { color?: string; className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={{ filter: `drop-shadow(0 0 3px ${color})` }} aria-hidden>
      <circle r="13" fill="#0a0014" stroke={color} strokeWidth="2" />
      <ChidoriBolts count={7} reach={46} width={3.5} color={color} interval={110} />
    </svg>
  );
}

function Spin({ dur, reverse, children }: { dur: number; reverse?: boolean; children: ReactNode }) {
  return (
    // CSS, not motion: a parent <AnimatePresence initial={false}> would freeze a motion loop on first mount.
    <g
      className="animate-spin"
      style={{ transformBox: "fill-box", transformOrigin: "center", animationDuration: `${dur}s`, animationDirection: reverse ? "reverse" : "normal" }}
    >
      {/* Invisible bounds keep the rotation centred on 0,0. */}
      <circle r="48" fill="none" />
      {children}
    </g>
  );
}

/** A spinning sphere of chakra with orbiting wind rings. Centred in a 100×100 box. */
export function Rasengan({ color = "#4cc9ff", className = "" }: { color?: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={{ overflow: "visible" }} aria-hidden>
      <style>{"@keyframes rasengan-dash{to{stroke-dashoffset:-100}}"}</style>
      <defs>
        <radialGradient id={`core-${id}`}>
          <stop offset="0%" stopColor="#fff" />
          <stop offset="30%" stopColor="#e9f8ff" />
          <stop offset="62%" stopColor={color} />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="40" fill={`url(#core-${id})`} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />

      {/* Inner spiral streams */}
      <Spin dur={0.5}>
        {[0, 72, 144, 216, 288].map((a) => (
          <path
            key={a}
            transform={`rotate(${a})`}
            d="M0 -4 Q12 -6 16 -20 Q18 -30 10 -34"
            stroke="#fff"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
            opacity=".9"
          />
        ))}
      </Spin>
      <Spin dur={0.8} reverse>
        {[0, 90, 180, 270].map((a) => (
          <path
            key={a}
            transform={`rotate(${a})`}
            d="M24 -18 Q36 -4 30 14"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        ))}
      </Spin>

      {/* Wind rings: dashes racing round tilted orbits */}
      {[0, 60, 120].map((a, i) => (
        <g key={a} transform={`rotate(${a})`}>
          <ellipse
            rx="46"
            ry="13"
            fill="none"
            stroke={i === 1 ? "#fff" : color}
            strokeWidth="1.6"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="28 72"
            style={{ animation: `rasengan-dash ${0.45 + i * 0.1}s linear infinite` }}
          />
        </g>
      ))}
    </svg>
  );
}
