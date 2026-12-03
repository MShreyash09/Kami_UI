"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface BankaiTransitionProps {
  /** Set to true to start the release. Set it back to false in `onComplete`. */
  open: boolean;
  /** Fires at the peak of the white flash, while the screen is covered. Swap your content here. */
  onSwap?: () => void;
  /** Fires once the overlay has fully faded out. */
  onComplete?: () => void;
  /** Release command shown first. */
  callout?: string;
  /** Kanji flashed at the peak of the spin. */
  sigil?: string;
  /** Romanized label under the kanji. */
  sigilLabel?: string;
  /** What spins in the centre. Defaults to the Sakanade blade. */
  emblem?: ReactNode;
  /** Optional sound played with the callout. Bring your own file. */
  audioSrc?: string;
  /** Playback speed multiplier. 2 = twice as fast. */
  speed?: number;
  /** Ring and glow colour. */
  accent?: string;
  /** Kanji and second glow colour. */
  secondary?: string;
}

type Phase = "idle" | "veil" | "callout" | "callout-out" | "release";

// Timeline in ms at speed 1.
const T = { calloutOut: 2000, release: 2400, swap: 4450, end: 4800 };
const RELEASE_MS = T.end - T.release;

export function BankaiTransition({
  open,
  onSwap,
  onComplete,
  callout = "Bankai",
  sigil = "逆撫",
  sigilLabel = "Sakanade",
  emblem,
  audioSrc,
  speed = 1,
  accent = "#ff3d7f",
  secondary = "#f5b83d",
}: BankaiTransitionProps) {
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
    const at = (ms: number, fn: () => void) =>
      timers.current.push(setTimeout(fn, ms / speed));

    let audio: HTMLAudioElement | undefined;
    if (reduce) {
      setPhase("veil");
      at(250, swap);
      at(350, () => setPhase("idle"));
    } else {
      setPhase("callout");
      at(T.calloutOut, () => setPhase("callout-out"));
      at(T.release, () => setPhase("release"));
      at(T.swap, swap);
      at(T.end, () => setPhase("idle"));
      if (audioSrc) {
        audio = new Audio(audioSrc);
        audio.play().catch(() => {}); // blocked autoplay: animation still runs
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

  // Lock scroll and allow Escape to skip while the overlay is up.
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
  const showCallout = phase === "callout" || phase === "callout-out";

  if (!mounted) return null;
  // Portal to <body> so a transformed or filtered ancestor can't trap the fixed overlay.
  return createPortal(
    <AnimatePresence onExitComplete={() => cb.current.onComplete?.()}>
      {visible && (
        <motion.div
          key="bankai"
          ref={overlay}
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.15 : sec(400) }}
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

          {/* Vignette tinted with the accent */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(ellipse at center, ${accent}14 0%, transparent 60%)`,
            }}
          />

          {showCallout && (
            <Callout text={callout} exiting={phase === "callout-out"} sec={sec} />
          )}

          {phase === "release" && (
            <Release
              emblem={emblem ?? <SakanadeEmblem className="h-[52vh] max-h-[460px] w-auto" />}
              sigil={sigil}
              sigilLabel={sigilLabel}
              accent={accent}
              secondary={secondary}
              duration={sec(RELEASE_MS)}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Callout({
  text,
  exiting,
  sec,
}: {
  text: string;
  exiting: boolean;
  sec: (ms: number) => number;
}) {
  return (
    <motion.div
      aria-hidden
      className="relative z-20 flex select-none flex-col items-center"
      // Sakanade turns the world around: the callout mirrors itself on the way out.
      animate={exiting ? { opacity: 0, scaleX: -1.15, scaleY: 1.15 } : { opacity: 1 }}
      transition={{ duration: sec(400), ease: "easeIn" }}
    >
      <motion.h2
        className="font-extrabold uppercase text-white"
        style={{
          fontSize: "clamp(3rem, 11vw, 9rem)",
          lineHeight: 1,
          textShadow: "0 0 60px rgba(255,255,255,.15)",
        }}
        initial={{ opacity: 0, y: 30, letterSpacing: "0.45em", filter: "blur(12px)" }}
        animate={{ opacity: 1, y: 0, letterSpacing: "0.12em", filter: "blur(0px)" }}
        transition={{ duration: sec(900), ease: [0.16, 1, 0.3, 1] }}
      >
        {text}
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.3, 1] }}
          transition={{ delay: sec(700), duration: sec(900) }}
        >
          …
        </motion.span>
      </motion.h2>
      <motion.div
        className="mt-6 h-px bg-white/30"
        initial={{ width: 0 }}
        animate={{ width: "min(320px, 60vw)" }}
        transition={{ delay: sec(500), duration: sec(1000), ease: "easeOut" }}
      />
    </motion.div>
  );
}

function Release({
  emblem,
  sigil,
  sigilLabel,
  accent,
  secondary,
  duration: d,
}: {
  emblem: ReactNode;
  sigil: string;
  sigilLabel: string;
  accent: string;
  secondary: string;
  duration: number;
}) {
  // Keyframe times are fractions of the release; the flash peaks at the swap point.
  const peak = (T.swap - T.release) / RELEASE_MS;

  return (
    <>
      {/* Shockwave rings */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          aria-hidden
          className="pointer-events-none absolute rounded-full"
          style={{ border: `1.5px solid ${accent}`, boxShadow: `0 0 24px ${accent}66` }}
          initial={{ width: 0, height: 0, opacity: 0.8 }}
          animate={{ width: 900 + i * 300, height: 900 + i * 300, opacity: 0 }}
          transition={{ delay: d * (0.18 + i * 0.07), duration: d * 0.5, ease: "easeOut" }}
        />
      ))}

      {/* The emblem: drops in, holds, spins a full turn, collapses */}
      <motion.div
        aria-hidden
        className="relative z-10"
        initial={{ scale: 0, opacity: 0, rotate: -12 }}
        animate={{
          scale: [0, 1.12, 1, 1, 0.75],
          opacity: [0, 1, 1, 1, 0],
          rotate: [-12, 0, 0, 360, 360],
          filter: [
            `drop-shadow(0 0 0px ${secondary})`,
            `drop-shadow(0 0 30px ${secondary}99)`,
            `drop-shadow(0 0 50px ${accent}aa)`,
            `drop-shadow(0 0 80px ${accent})`,
            `drop-shadow(0 0 0px ${accent})`,
          ],
        }}
        transition={{ duration: d, times: [0, 0.12, 0.22, 0.78, peak], ease: [0.45, 0, 0.2, 1] }}
      >
        {emblem}
      </motion.div>

      {/* Sigil flash at the end of the spin */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute z-20 flex flex-col items-center gap-3"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: [0, 0, 1, 1, 0], scale: [0.85, 0.85, 1, 1.04, 1.1] }}
        transition={{ duration: d, times: [0, 0.5, 0.58, 0.76, peak - 0.02], ease: "easeOut" }}
      >
        <span
          className="font-extrabold leading-none"
          style={{
            fontFamily: "'Shippori Mincho', 'Noto Serif JP', serif",
            fontSize: "clamp(4rem, 12vw, 8rem)",
            color: secondary,
            textShadow: `0 0 40px ${secondary}88, 0 2px 0 #000`,
          }}
        >
          {sigil}
        </span>
        <span
          className="font-mono text-sm uppercase md:text-base"
          style={{ letterSpacing: "0.6em", color: accent }}
        >
          {sigilLabel}
        </span>
      </motion.div>

      {/* Diagonal slash across the screen */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 z-30 h-[3px] w-[160vmax] bg-white"
        style={{
          x: "-50%",
          y: "-50%",
          rotate: -24,
          boxShadow: `0 0 18px #fff, 0 0 40px ${accent}`,
          transformOrigin: "left center",
        }}
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: [0, 0, 1, 1], opacity: [1, 1, 1, 0] }}
        transition={{ duration: d, times: [0, 0.72, 0.78, 0.84], ease: "easeOut" }}
      />

      {/* White flash: covers the content swap */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-40 bg-white"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1, 0] }}
        transition={{ duration: d, times: [0, 0.76, peak, 1], ease: "easeOut" }}
      />
    </>
  );
}

/** Sakanade: silver blade, gold guard, sakura-wrapped hilt, ring pommel. */
export function SakanadeEmblem({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const g = (n: string) => `${n}-${id}`;
  return (
    <svg viewBox="138 -4 224 856" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <linearGradient id={g("blade")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#d9d9e8" />
          <stop offset="45%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#b9b9cc" />
        </linearGradient>
        <linearGradient id={g("gold")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffd77a" />
          <stop offset="50%" stopColor="#d9a23a" />
          <stop offset="100%" stopColor="#9c6d1c" />
        </linearGradient>
        <linearGradient id={g("ring")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f1ecf7" />
          <stop offset="50%" stopColor="#c4bcd2" />
          <stop offset="100%" stopColor="#8e86a0" />
        </linearGradient>
        <filter id={g("glow")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Blade */}
      <path
        d="M240 30 L243 30 Q258 100 260 200 L262 420 L260 430 L238 430 L236 420 L238 200 Q240 100 240 30Z"
        fill={`url(#${g("blade")})`}
        stroke="#b8b8c8"
        strokeWidth="0.5"
      />
      <path d="M240 30 L250 5 L243 30Z" fill="#f4f4ff" stroke="#c0c0d0" strokeWidth="0.5" />
      {/* Hamon */}
      <path
        d="M240 60 Q245 80 242 110 Q248 140 243 180 Q249 220 244 260 Q250 300 245 340 Q251 370 246 400 L246 430 L244 430 L244 400 Q248 370 243 340 Q247 300 242 260 Q246 220 241 180 Q245 140 240 110 Q243 80 240 60Z"
        fill="rgba(255,255,255,.35)"
      />

      {/* Tsuba */}
      <rect x="220" y="425" width="60" height="20" rx="3" fill={`url(#${g("gold")})`} stroke="#8a6b1a" />

      {/* Tsuka with diamond wrap */}
      <rect x="237" y="445" width="26" height="170" rx="4" fill="#c0387a" />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i} stroke="rgba(255,255,255,.75)" strokeWidth="2">
          <line x1="237" y1={452 + i * 15} x2="263" y2={459 + i * 15} />
          <line x1="263" y1={452 + i * 15} x2="237" y2={459 + i * 15} />
        </g>
      ))}
      <rect x="234" y="443" width="32" height="8" rx="2" fill={`url(#${g("gold")})`} />
      <rect x="234" y="612" width="32" height="10" rx="3" fill={`url(#${g("gold")})`} />

      {/* Ring pommel */}
      <path
        d="M245 622 L245 652 Q245 660 250 660 Q255 660 255 652 L255 622"
        fill={`url(#${g("ring")})`}
      />
      <circle cx="250" cy="740" r="90" stroke={`url(#${g("ring")})`} strokeWidth="12" filter={`url(#${g("glow")})`} />
      <circle cx="250" cy="740" r="90" stroke="rgba(255,255,255,.18)" strokeWidth="4" />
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
