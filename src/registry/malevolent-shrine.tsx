"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface MalevolentShrineProps {
  /** Set to true to expand the domain. Set it back to false in `onComplete`. */
  open: boolean;
  /** Fires while the screen is fully covered, just before it is cut in two. Swap content here. */
  onSwap?: () => void;
  /** Fires once the overlay is gone. */
  onComplete?: () => void;
  /** Small label above the chant. */
  callout?: string;
  /** Domain name in kanji. */
  sigil?: string;
  /** Domain name in English. */
  sigilLabel?: string;
  /** What rises from the ground. Defaults to the shrine. */
  emblem?: ReactNode;
  /** Optional sound played with the chant. Bring your own file. */
  audioSrc?: string;
  /** Playback speed multiplier. 2 = twice as fast. */
  speed?: number;
  /** Sky, rim light and slash glow colour. */
  accent?: string;
}

type Phase = "idle" | "veil" | "chant" | "shrine" | "slash" | "split";

// Timeline in ms at speed 1.
const T = { shrine: 1400, slash: 3300, swap: 4250, end: 5000 };

export function MalevolentShrine({
  open,
  onSwap,
  onComplete,
  callout = "Domain Expansion",
  sigil = "伏魔御厨子",
  sigilLabel = "Malevolent Shrine",
  emblem,
  audioSrc,
  speed = 1,
  accent = "#ff2a3d",
}: MalevolentShrineProps) {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const swapped = useRef(false);
  const cb = useRef({ onSwap, onComplete });
  cb.current = { onSwap, onComplete };

  const swap = () => {
    if (swapped.current) return;
    swapped.current = true;
    cb.current.onSwap?.();
  };

  const skip = () => {
    timers.current.forEach(clearTimeout);
    swap();
    setPhase("idle");
  };

  useEffect(() => {
    if (!open) {
      setPhase("idle");
      return;
    }
    swapped.current = false;
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms / speed));

    let audio: HTMLAudioElement | undefined;
    if (reduce) {
      setPhase("veil");
      at(250, swap);
      at(350, () => setPhase("idle"));
    } else {
      setPhase("chant");
      at(T.shrine, () => setPhase("shrine"));
      at(T.slash, () => setPhase("slash"));
      at(T.swap, () => {
        swap();
        setPhase("split");
      });
      at(T.end, () => setPhase("idle"));
      if (audioSrc) {
        audio = new Audio(audioSrc);
        audio.play().catch(() => {});
      }
    }
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      audio?.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const visible = phase !== "idle";
  const overlay = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible) return;
    const release = takeOver(overlay.current);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);
    return () => {
      release();
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const sec = (ms: number) => ms / 1000 / speed;
  const bg = `radial-gradient(ellipse 120% 70% at 50% 100%, ${accent}cc 0%, #4a0710 35%, #120205 70%, #050102 100%)`;

  if (!mounted) return null;
  // Portal to <body> so a transformed or filtered ancestor can't trap the fixed overlay.
  return createPortal(
    <AnimatePresence onExitComplete={() => cb.current.onComplete?.()}>
      {visible && (
        <motion.div
          key="shrine"
          ref={overlay}
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[9999] overflow-hidden"
          initial={{ opacity: 0 }}
          animate={
            phase === "slash"
              ? { opacity: 1, x: [0, -14, 12, -8, 10, -4, 0], y: [0, 8, -10, 6, -6, 3, 0] }
              : { opacity: 1, x: 0, y: 0 }
          }
          exit={{ opacity: 0 }}
          transition={phase === "slash" ? { duration: sec(500), repeat: 1 } : { duration: sec(300) }}
          onClick={skip}
        >
          <span className="sr-only">
            {callout}: {sigilLabel}. Press Escape to skip.
          </span>
          {/* Clicks bubble to the overlay's onClick, which skips. */}
          <button
            type="button"
            data-kami-skip
            className="absolute bottom-6 right-6 z-50 rounded-full border border-white/40 bg-black/60 px-4 py-2 font-mono text-xs uppercase tracking-widest text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Skip
          </button>

          {phase === "veil" && <div className="absolute inset-0 bg-black" />}

          {phase === "chant" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black">
              <Chant callout={callout} sec={sec} accent={accent} />
            </div>
          )}

          {(phase === "shrine" || phase === "slash") && (
            <>
              {/* Blood sky floods up from the ground */}
              <motion.div
                aria-hidden
                className="absolute inset-0"
                style={{ background: bg }}
                initial={{ clipPath: "inset(100% 0 0 0)" }}
                animate={{ clipPath: "inset(0% 0 0 0)" }}
                transition={{ duration: sec(700), ease: [0.7, 0, 0.3, 1] }}
              />
              {/* Ash drifting upward */}
              <Embers accent={accent} sec={sec} />

              {/* The shrine rises */}
              <motion.div
                aria-hidden
                className="absolute inset-x-0 bottom-0 flex justify-center"
                initial={{ y: "100%" }}
                animate={{ y: "6%" }}
                transition={{ delay: sec(300), duration: sec(1100), ease: [0.16, 1, 0.3, 1] }}
                style={{ filter: `drop-shadow(0 0 40px ${accent}88)` }}
              >
                {emblem ?? <ShrineEmblem accent={accent} className="h-[68vh] w-auto max-w-[96vw]" />}
              </motion.div>

              {/* Domain name */}
              <motion.div
                aria-hidden
                className="absolute inset-x-0 top-[9vh] z-10 flex flex-col items-center gap-2"
                initial={{ opacity: 0, y: -16, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: sec(900), duration: sec(600) }}
              >
                <span
                  className="font-extrabold leading-none text-white"
                  style={{
                    fontFamily: "'Shippori Mincho', 'Noto Serif JP', serif",
                    fontSize: "clamp(2.6rem, 8vw, 6rem)",
                    textShadow: `0 0 30px ${accent}, 0 3px 0 #000`,
                  }}
                >
                  {sigil}
                </span>
                <span
                  className="font-mono text-xs uppercase text-white/80 md:text-sm"
                  style={{ letterSpacing: "0.6em" }}
                >
                  {sigilLabel}
                </span>
              </motion.div>

              {phase === "slash" && <Slashes accent={accent} sec={sec} />}
            </>
          )}

          {phase === "split" && <Split bg={bg} accent={accent} sec={sec} />}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Chant({ callout, accent, sec }: { callout: string; accent: string; sec: (ms: number) => number }) {
  return (
    <div aria-hidden className="flex flex-col items-center gap-6 select-none">
      <motion.span
        className="font-mono text-xs uppercase text-white/60 md:text-sm"
        style={{ letterSpacing: "0.7em" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: sec(400) }}
      >
        {callout}
      </motion.span>
      <div className="flex gap-3 md:gap-5">
        {"領域展開".split("").map((ch, i) => (
          <motion.span
            key={i}
            className="font-extrabold leading-none text-white"
            style={{
              fontFamily: "'Shippori Mincho', 'Noto Serif JP', serif",
              fontSize: "clamp(3rem, 10vw, 7rem)",
              textShadow: `0 0 24px ${accent}aa`,
            }}
            initial={{ opacity: 0, scale: 2.2, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ delay: sec(200 + i * 160), duration: sec(260), ease: [0.2, 0, 0, 1] }}
          >
            {ch}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

function Embers({ accent, sec }: { accent: string; sec: (ms: number) => number }) {
  const embers = useMemo(
    () =>
      Array.from({ length: 28 }, () => ({
        left: Math.random() * 100,
        size: 2 + Math.random() * 4,
        delay: Math.random() * 1200,
        dur: 1600 + Math.random() * 1400,
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {embers.map((e, i) => (
        <motion.span
          key={i}
          className="absolute bottom-0 rounded-full"
          style={{ left: `${e.left}%`, width: e.size, height: e.size, background: accent, boxShadow: `0 0 8px ${accent}` }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: "-90vh", opacity: [0, 1, 0] }}
          transition={{ delay: sec(e.delay), duration: sec(e.dur), ease: "easeOut", repeat: Infinity }}
        />
      ))}
    </div>
  );
}

/** Dismantle and Cleave: a barrage of cuts across the whole screen. */
function Slashes({ accent, sec }: { accent: string; sec: (ms: number) => number }) {
  const cuts = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        top: 5 + Math.random() * 90,
        left: -10 + Math.random() * 60,
        width: 40 + Math.random() * 70,
        rotate: -55 + Math.random() * 110,
        delay: i * 32,
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
      {cuts.map((c, i) => (
        <motion.div
          key={i}
          className="absolute h-[2px] bg-white"
          style={{
            top: `${c.top}%`,
            left: `${c.left}%`,
            width: `${c.width}vw`,
            rotate: c.rotate,
            transformOrigin: "left center",
            boxShadow: `0 0 10px #fff, 0 0 26px ${accent}`,
          }}
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: [0, 1, 1], opacity: [1, 1, 0] }}
          transition={{ delay: sec(c.delay), duration: sec(380), times: [0, 0.35, 1], ease: "easeOut" }}
        />
      ))}
      {/* 解 Dismantle / 捌 Cleave */}
      {["解", "捌"].map((ch, i) => (
        <motion.span
          key={ch}
          className="absolute font-extrabold leading-none text-white"
          style={{
            fontFamily: "'Shippori Mincho', 'Noto Serif JP', serif",
            fontSize: "clamp(6rem, 22vw, 16rem)",
            top: i ? "38%" : "22%",
            left: i ? "58%" : "12%",
            textShadow: `0 0 40px ${accent}`,
          }}
          initial={{ opacity: 0, scale: 1.6 }}
          animate={{ opacity: [0, 1, 0], scale: [1.6, 1, 0.95] }}
          transition={{ delay: sec(120 + i * 340), duration: sec(420) }}
        >
          {ch}
        </motion.span>
      ))}
      {/* Final white-out before the cut */}
      <motion.div
        className="absolute inset-0 bg-white"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1] }}
        transition={{ duration: sec(T.swap - T.slash), times: [0, 0.75, 1] }}
      />
    </div>
  );
}

/** The screen is cut along a diagonal and both halves fall away, revealing what's beneath. */
function Split({ bg, accent, sec }: { bg: string; accent: string; sec: (ms: number) => number }) {
  const half = (clip: string, dir: 1 | -1) => (
    <motion.div
      aria-hidden
      className="absolute inset-0"
      style={{ background: bg, clipPath: clip }}
      initial={{ x: 0, y: 0, rotate: 0 }}
      animate={{ x: `${dir * -18}vw`, y: `${dir * -110}vh`, rotate: dir * -6 }}
      transition={{ delay: sec(120), duration: sec(620), ease: [0.6, 0, 0.9, 0.4] }}
    />
  );
  return (
    <>
      {half("polygon(0 0, 100% 0, 100% 30%, 0 70%)", 1)}
      {half("polygon(0 70%, 100% 30%, 100% 100%, 0 100%)", -1)}
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-white"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: sec(180) }}
      />
      {/* The cut itself, matching the clip polygons at any aspect ratio */}
      <motion.svg
        aria-hidden
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{ filter: `drop-shadow(0 0 12px #fff) drop-shadow(0 0 24px ${accent})` }}
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: sec(320) }}
      >
        <line x1="0" y1="70" x2="100" y2="30" stroke="#fff" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </motion.svg>
    </>
  );
}

/** An original shrine: tiered horned roofs, a fanged gate, bone pillars and a field of skulls. */
export function ShrineEmblem({ accent = "#ff2a3d", className = "" }: { accent?: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  const maw = `maw-${id}`;
  const ink = "#0d0204";
  const rim = { stroke: accent, strokeWidth: 2, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 600 500" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <radialGradient id={maw} cx="50%" cy="80%" r="70%">
          <stop offset="0%" stopColor="#ffb199" />
          <stop offset="35%" stopColor={accent} />
          <stop offset="100%" stopColor="#2a0306" />
        </radialGradient>
      </defs>

      {/* Upper horns and finial */}
      <path d="M170 132 Q118 88 128 30 Q150 92 196 122 Z" fill={ink} {...rim} />
      <path d="M430 132 Q482 88 472 30 Q450 92 404 122 Z" fill={ink} {...rim} />
      <path d="M300 40 L312 110 L288 110 Z" fill={ink} {...rim} />

      {/* Upper tier */}
      <rect x="215" y="116" width="170" height="104" fill={ink} {...rim} />
      <path d="M118 150 Q300 96 482 150 L456 128 Q300 78 144 128 Z" fill={ink} {...rim} />
      {[247, 287, 327].map((x) => (
        <rect key={x} x={x} y="160" width="26" height="40" fill="#1e0507" stroke={accent} strokeOpacity=".4" />
      ))}

      {/* Lower horns */}
      <path d="M78 248 Q20 214 22 160 Q52 214 104 236 Z" fill={ink} {...rim} />
      <path d="M522 248 Q580 214 578 160 Q548 214 496 236 Z" fill={ink} {...rim} />

      {/* Main hall */}
      <rect x="140" y="220" width="320" height="215" fill={ink} {...rim} />
      <path d="M40 262 Q300 196 560 262 L522 232 Q300 168 78 232 Z" fill={ink} {...rim} />

      {/* Bone pillars */}
      {[118, 456].map((x) => (
        <g key={x}>
          <rect x={x} y="250" width="26" height="185" fill="#d9cbb8" opacity=".85" />
          <circle cx={x + 13} cy="250" r="16" fill="#d9cbb8" opacity=".85" />
          <circle cx={x + 13} cy="435" r="16" fill="#d9cbb8" opacity=".85" />
        </g>
      ))}

      {/* The maw: an open gate lined with fangs */}
      <path d="M200 435 L200 330 Q300 262 400 330 L400 435 Z" fill={`url(#${maw})`} />
      <path
        d="M200 330 L216 362 L230 318 L246 354 L262 304 L278 346 L300 294 L322 346 L338 304 L354 354 L370 318 L384 362 L400 330 Q300 262 200 330 Z"
        fill="#efe6d8"
      />
      <path
        d="M200 435 L218 402 L236 435 L256 396 L276 435 L300 390 L324 435 L344 396 L364 435 L382 402 L400 435 Z"
        fill="#efe6d8"
      />

      {/* Base and skulls */}
      <rect x="30" y="432" width="540" height="40" fill={ink} {...rim} />
      {Array.from({ length: 16 }, (_, i) => {
        const cx = 48 + i * 33.5;
        const cy = 478 - (i % 2) * 8;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r="15" fill="#e3d6c3" />
            <rect x={cx - 8} y={cy + 8} width="16" height="9" rx="2" fill="#e3d6c3" />
            <circle cx={cx - 5.5} cy={cy - 1} r="4" fill={ink} />
            <circle cx={cx + 5.5} cy={cy - 1} r="4" fill={ink} />
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Take over the page while the overlay is up: lock scroll, make everything behind it inert
 * and move focus to the Skip button. Returns the undo, which restores focus to whatever
 * started the effect. Ref-counted on <body> so overlapping Kami overlays clean up correctly.
 */
function takeOver(overlay: HTMLElement | null) {
  const body = document.body;
  const opener = document.activeElement as HTMLElement | null;
  const count = Number(body.dataset.kamiOverlays ?? 0);
  if (!count) body.dataset.kamiOverflow = body.style.overflow;
  body.dataset.kamiOverlays = String(count + 1);
  body.style.overflow = "hidden";
  const covered = [...body.children].filter((el) => el !== overlay && !el.hasAttribute("inert"));
  covered.forEach((el) => el.setAttribute("inert", ""));
  overlay?.querySelector<HTMLElement>("[data-kami-skip]")?.focus({ preventScroll: true });
  return () => {
    covered.forEach((el) => el.removeAttribute("inert"));
    const left = Number(body.dataset.kamiOverlays ?? 1) - 1;
    if (left > 0) {
      body.dataset.kamiOverlays = String(left);
    } else {
      body.style.overflow = body.dataset.kamiOverflow ?? "";
      delete body.dataset.kamiOverlays;
      delete body.dataset.kamiOverflow;
    }
    opener?.focus?.({ preventScroll: true });
  };
}
