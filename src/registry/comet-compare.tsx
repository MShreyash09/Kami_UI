"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface CometCompareProps {
  /** Left side, such as an <img>. Fills the frame. */
  before: ReactNode;
  /** Right side. Fills the frame. */
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** Starting divider position, in percent. */
  initial?: number;
  /** Height of the horizon, in percent from the top. The divider's lens flare sits here. */
  horizon?: number;
  /** Draw the split comet, stars and shooting stars over the sky. */
  sky?: boolean;
  /** Accessible name for the slider. */
  label?: string;
  /** Classes for the frame. Give it a size or an aspect ratio. */
  className?: string;
}

/** A before/after comparison under a twilight sky: a beam of light divides two worlds while a comet splits overhead. */
export function CometCompare({
  before,
  after,
  beforeLabel,
  afterLabel,
  initial = 50,
  horizon = 72,
  sky = true,
  label = "Comparison divider",
  className = "",
}: CometCompareProps) {
  const reduce = useReducedMotion();
  const [pos, setPos] = useState(initial);
  const frame = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const moveTo = (clientX: number) => {
    const r = frame.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  const onDown = (e: PointerEvent) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  };
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    const next = { ArrowLeft: pos - step, ArrowDown: pos - step, ArrowRight: pos + step, ArrowUp: pos + step, Home: 0, End: 100 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setPos(Math.min(100, Math.max(0, next)));
  };

  return (
    <div
      ref={frame}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      aria-valuetext={`${Math.round(pos)}% ${beforeLabel ?? "before"}`}
      className={`group relative cursor-ew-resize touch-none select-none overflow-hidden rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${className}`}
      onPointerDown={onDown}
      onPointerMove={(e) => dragging.current && moveTo(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onKeyDown={onKey}
    >
      <div className="absolute inset-0 [&>*]:size-full [&>img]:object-cover">{after}</div>
      <div className="absolute inset-0 [&>*]:size-full [&>img]:object-cover" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {before}
      </div>

      {sky && <Sky reduce={!!reduce} />}

      {/* The divider: a beam of light, brightest at the horizon */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
        <div
          className="absolute inset-y-0 w-[2px] -translate-x-1/2"
          style={{
            background: `linear-gradient(to bottom, rgb(255 255 255 / .15), rgb(255 255 255 / .9) ${horizon}%, rgb(255 255 255 / .5))`,
            boxShadow: "0 0 12px 2px rgb(255 240 210 / .7)",
          }}
        />
        <Flare top={horizon} reduce={!!reduce} />
      </div>

      {beforeLabel && <Chip side="left" show={pos > 18}>{beforeLabel}</Chip>}
      {afterLabel && <Chip side="right" show={pos < 82}>{afterLabel}</Chip>}
    </div>
  );
}

function Chip({ side, show, children }: { side: "left" | "right"; show: boolean; children: ReactNode }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute top-3 max-w-[calc(50%-1.25rem)] truncate rounded-full bg-black/40 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-white backdrop-blur transition-opacity ${
        side === "left" ? "left-3" : "right-3"
      } ${show ? "opacity-100" : "opacity-0"}`}
    >
      {children}
    </span>
  );
}

/** Four-point lens flare where the beam meets the horizon. It's also the visible drag handle. */
function Flare({ top, reduce }: { top: number; reduce: boolean }) {
  return (
    <motion.div
      className="absolute size-28 -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 group-active:scale-125"
      style={{ top: `${top}%` }}
      animate={reduce ? undefined : { rotate: [0, 8, 0], opacity: [0.85, 1, 0.85] }}
      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
    >
      <span className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle, rgb(255 250 235 / .95) 0, rgb(255 220 170 / .45) 12%, transparent 45%)" }} />
      <span className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2" style={{ background: "linear-gradient(transparent, #fff, transparent)" }} />
      <span className="absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2" style={{ background: "linear-gradient(to right, transparent, #fff, transparent)" }} />
      <span
        className="absolute left-1/2 top-1/2 h-[60%] w-px -translate-x-1/2 -translate-y-1/2 rotate-45"
        style={{ background: "linear-gradient(transparent, rgb(255 255 255 / .7), transparent)" }}
      />
      <span
        className="absolute left-1/2 top-1/2 h-[60%] w-px -translate-x-1/2 -translate-y-1/2 -rotate-45"
        style={{ background: "linear-gradient(transparent, rgb(255 255 255 / .7), transparent)" }}
      />
      {/* Grip hint */}
      <span className="absolute left-1/2 top-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-white/20 text-[10px] text-white backdrop-blur-sm">
        ⟷
      </span>
    </motion.div>
  );
}

/** Stars, a comet trail that splits in two, and occasional shooting stars. Screen-blended, so it only adds light. */
function Sky({ reduce }: { reduce: boolean }) {
  const id = useId().replace(/:/g, "");
  const stars = useMemo(
    () => Array.from({ length: 40 }, () => ({ x: Math.random() * 100, y: Math.random() * 45, r: 0.15 + Math.random() * 0.25, d: 1.5 + Math.random() * 3 })),
    [],
  );
  const shooting = useMemo(
    () => Array.from({ length: 3 }, (_, i) => ({ x: 20 + Math.random() * 70, y: 3 + Math.random() * 25, delay: 2 + i * 3.5 + Math.random() * 2 })),
    [],
  );

  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full mix-blend-screen" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`trail-${id}`} gradientUnits="userSpaceOnUse" x1="92" y1="-4" x2="42" y2="52">
          <stop offset="0" stopColor="#7fd4ff" stopOpacity="0" />
          <stop offset=".55" stopColor="#9fe0ff" stopOpacity=".6" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id={`frag-${id}`} gradientUnits="userSpaceOnUse" x1="62" y1="26" x2="66" y2="48">
          <stop offset="0" stopColor="#ff8fb1" stopOpacity="0" />
          <stop offset="1" stopColor="#ffb3c8" />
        </linearGradient>
        <filter id={`glow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </defs>

      {stars.map((s, i) => (
        <motion.circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="#fff"
          animate={reduce ? undefined : { opacity: [0.2, 1, 0.2] }}
          transition={{ duration: s.d, repeat: Infinity, delay: i * 0.13 }}
        />
      ))}

      {/* The comet: a long trail, and a pink fragment breaking away from it */}
      <motion.g animate={reduce ? undefined : { opacity: [0.85, 1, 0.85] }} transition={{ duration: 4, repeat: Infinity }}>
        {[
          { d: "M92 -4 Q62 18 42 52", g: `trail-${id}`, w: 1.6 },
          { d: "M64 22 Q63 36 66 48", g: `frag-${id}`, w: 1 },
        ].map((t) => (
          <g key={t.d}>
            <path d={t.d} fill="none" stroke={`url(#${t.g})`} strokeWidth={t.w * 4} strokeLinecap="round" filter={`url(#glow-${id})`} vectorEffect="non-scaling-stroke" opacity=".7" />
            <path d={t.d} fill="none" stroke={`url(#${t.g})`} strokeWidth={t.w} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
        <circle cx="42" cy="52" r=".9" fill="#fff" filter={`url(#glow-${id})`} />
        <circle cx="66" cy="48" r=".6" fill="#ffd0dc" filter={`url(#glow-${id})`} />
      </motion.g>

      {!reduce &&
        shooting.map((s, i) => (
          <motion.line
            key={i}
            x1={s.x}
            y1={s.y}
            x2={s.x - 12}
            y2={s.y + 8}
            stroke="#fff"
            strokeWidth="1.2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            pathLength={1}
            strokeDasharray="0.3 1"
            initial={{ strokeDashoffset: 0.3, opacity: 0 }}
            animate={{ strokeDashoffset: [0.3, -1], opacity: [0, 1, 0] }}
            transition={{ duration: 0.9, delay: s.delay, repeat: Infinity, repeatDelay: 9 }}
          />
        ))}
    </svg>
  );
}
