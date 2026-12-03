"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface InfiniteVoidProps {
  /** Set to true to expand the domain. Set it back to false in `onComplete`. */
  open: boolean;
  /** Fires at the peak of the white-out, while the screen is fully covered. Swap content here. */
  onSwap?: () => void;
  /** Fires once the overlay has faded out. */
  onComplete?: () => void;
  /** Small label above the chant. */
  callout?: string;
  /** Domain name in kanji. */
  sigil?: string;
  /** Domain name in English. */
  sigilLabel?: string;
  /** What sits at the centre of the void. Defaults to the eye. */
  emblem?: ReactNode;
  /** Optional sound played with the chant. Bring your own file. */
  audioSrc?: string;
  /** Playback speed multiplier. 2 = twice as fast. */
  speed?: number;
  /** Glow, star and ring colour. */
  accent?: string;
  /** Nebula colour. */
  secondary?: string;
}

type Phase = "idle" | "veil" | "chant" | "void" | "overload";

// Timeline in ms at speed 1.
const T = { void: 1300, overload: 3900, swap: 4600 };

export function InfiniteVoid({
  open,
  onSwap,
  onComplete,
  callout = "Domain Expansion",
  sigil = "無量空処",
  sigilLabel = "Infinite Void",
  emblem,
  audioSrc,
  speed = 1,
  accent = "#7df9ff",
  secondary = "#7b4dff",
}: InfiniteVoidProps) {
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
      at(T.void, () => setPhase("void"));
      at(T.overload, () => setPhase("overload"));
      at(T.swap, () => {
        swap();
        setPhase("idle");
      });
      if (audioSrc) {
        audio = new Audio(audioSrc);
        audio.play().catch(() => { });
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
  const inVoid = phase === "void" || phase === "overload";

  if (!mounted) return null;
  // Portal to <body> so a transformed or filtered ancestor can't trap the fixed overlay.
  return createPortal(
    <AnimatePresence onExitComplete={() => cb.current.onComplete?.()}>
      {visible && (
        <motion.div
          key="void"
          ref={overlay}
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[9999] overflow-hidden bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          // The white-out dissolves straight into the new content.
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.15 : sec(phase === "chant" ? 300 : 700) }}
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

          {phase === "chant" && <Chant callout={callout} accent={accent} sec={sec} />}

          {inVoid && (
            <>
              {/* The void opens from a single point */}
              <motion.div
                aria-hidden
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse at 30% 30%, ${secondary}55 0%, transparent 45%), radial-gradient(ellipse at 75% 70%, ${accent}22 0%, transparent 50%), radial-gradient(circle at center, #0b0820 0%, #020107 70%)`,
                }}
                initial={{ clipPath: "circle(0% at 50% 50%)" }}
                animate={{ clipPath: "circle(150% at 50% 50%)" }}
                transition={{ duration: sec(1000), ease: [0.7, 0, 0.2, 1] }}
              />
              <motion.div
                aria-hidden
                className="absolute left-1/2 top-1/2 size-4 rounded-full"
                style={{ x: "-50%", y: "-50%", border: `2px solid ${accent}`, boxShadow: `0 0 40px ${accent}, inset 0 0 20px ${accent}` }}
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: 220, opacity: 0 }}
                transition={{ duration: sec(1000), ease: [0.7, 0, 0.2, 1] }}
              />

              <Warp accent={accent} sec={sec} fast={phase === "overload"} />

              {/* The eye at the centre of infinity */}
              <motion.div
                aria-hidden
                className="absolute inset-0 flex items-center justify-center"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: phase === "overload" ? 1.25 : 1, opacity: 1 }}
                transition={{ delay: phase === "overload" ? 0 : sec(600), duration: sec(900), ease: [0.16, 1, 0.3, 1] }}
              >
                {emblem ?? <VoidEye accent={accent} secondary={secondary} className="size-[min(62vh,80vw)]" />}
              </motion.div>

              {/* Domain name */}
              <motion.div
                aria-hidden
                className="absolute inset-x-0 bottom-[8vh] z-10 flex flex-col items-center gap-2"
                initial={{ opacity: 0, y: 16, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: sec(1200), duration: sec(700) }}
              >
                <span
                  className="font-extrabold leading-none text-white"
                  style={{
                    fontFamily: "'Shippori Mincho', 'Noto Serif JP', serif",
                    fontSize: "clamp(2.6rem, 8vw, 6rem)",
                    textShadow: `0 0 30px ${accent}, 0 0 60px ${secondary}`,
                  }}
                >
                  {sigil}
                </span>
                <span className="font-mono text-xs uppercase md:text-sm" style={{ letterSpacing: "0.6em", color: accent }}>
                  {sigilLabel}
                </span>
              </motion.div>

              {/* Information overload: ripples, then everything goes white */}
              {phase === "overload" && (
                <>
                  {[0, 1, 2, 3].map((i) => (
                    <motion.div
                      key={i}
                      aria-hidden
                      className="absolute left-1/2 top-1/2 size-10 rounded-full"
                      style={{ x: "-50%", y: "-50%", border: `1px solid ${accent}` }}
                      initial={{ scale: 1, opacity: 0.9 }}
                      animate={{ scale: 80, opacity: 0 }}
                      transition={{ delay: sec(i * 120), duration: sec(700), ease: "easeIn" }}
                    />
                  ))}
                  <motion.div
                    aria-hidden
                    className="absolute inset-0 z-30 bg-white"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: sec(T.swap - T.overload), ease: [0.8, 0, 1, 1] }}
                  />
                </>
              )}
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Chant({ callout, accent, sec }: { callout: string; accent: string; sec: (ms: number) => number }) {
  return (
    <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center gap-6 select-none">
      <motion.span
        className="font-mono text-xs uppercase text-white/60 md:text-sm"
        style={{ letterSpacing: "0.7em" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: sec(400) }}
      >
        {callout}
      </motion.span>
      <motion.span
        className="font-extrabold leading-none text-white"
        style={{
          fontFamily: "'Shippori Mincho', 'Noto Serif JP', serif",
          fontSize: "clamp(3rem, 10vw, 7rem)",
        }}
        initial={{ opacity: 0, letterSpacing: "0.6em", textShadow: `0 0 0px ${accent}` }}
        animate={{ opacity: 1, letterSpacing: "0.15em", textShadow: `0 0 36px ${accent}` }}
        transition={{ delay: sec(150), duration: sec(1000), ease: [0.16, 1, 0.3, 1] }}
      >
        領域展開
      </motion.span>
    </div>
  );
}

/** Stars streaming outward from the centre. */
function Warp({ accent, sec, fast }: { accent: string; sec: (ms: number) => number; fast: boolean }) {
  const stars = useMemo(
    () =>
      // Fewer streaks on phones, where every animated layer costs more.
      Array.from({ length: window.matchMedia("(max-width: 639px)").matches ? 28 : 64 }, () => ({
        angle: Math.random() * 360,
        delay: Math.random() * 1200,
        dur: 900 + Math.random() * 900,
        len: 20 + Math.random() * 60,
        white: Math.random() > 0.35,
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
      {stars.map((s, i) => (
        <div key={i} className="absolute" style={{ transform: `rotate(${s.angle}deg)` }}>
          <motion.span
            className="absolute block w-[2px] -translate-x-1/2 rounded-full"
            style={{
              height: s.len,
              background: s.white ? "#fff" : accent,
              transformOrigin: "bottom center",
            }}
            initial={{ y: 0, opacity: 0, scaleY: 0.2 }}
            animate={{ y: "-80vmax", opacity: [0, 1, 1], scaleY: [0.2, 2.5] }}
            transition={{
              delay: sec(400 + s.delay),
              duration: sec(fast ? s.dur / 3 : s.dur),
              ease: "easeIn",
              repeat: Infinity,
            }}
          />
        </div>
      ))}
    </div>
  );
}

/** An original eye: a crystalline iris wrapped in rotating rings of infinity. */
export function VoidEye({
  accent = "#7df9ff",
  secondary = "#7b4dff",
  className = "",
}: {
  accent?: string;
  secondary?: string;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const iris = `iris-${id}`;
  const ring = `ring-${id}`;
  return (
    <div className={`relative ${className}`}>
      {/* Outer rings spin in opposite directions */}
      <motion.svg
        viewBox="0 0 400 400"
        fill="none"
        className="absolute inset-0 h-full w-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 24, ease: "linear", repeat: Infinity }}
      >
        <defs>
          <path id={ring} d="M200 200 m-178 0 a178 178 0 1 1 356 0 a178 178 0 1 1 -356 0" />
        </defs>
        <text fill={accent} fillOpacity=".55" fontSize="13" fontFamily="ui-monospace, monospace" letterSpacing="6">
          <textPath href={`#${ring}`}>
            ∞ 無下限 ∞ INFINITY ∞ 無下限 ∞ INFINITY ∞ 無下限 ∞ INFINITY ∞ 無下限 ∞ INFINITY ∞
          </textPath>
        </text>
        <circle cx="200" cy="200" r="160" stroke={accent} strokeOpacity=".35" strokeDasharray="2 10" />
      </motion.svg>
      <motion.svg
        viewBox="0 0 400 400"
        fill="none"
        className="absolute inset-0 h-full w-full"
        animate={{ rotate: -360 }}
        transition={{ duration: 14, ease: "linear", repeat: Infinity }}
      >
        <circle cx="200" cy="200" r="142" stroke={secondary} strokeOpacity=".6" strokeWidth="1.5" strokeDasharray="60 14 6 14" />
        <circle cx="200" cy="200" r="128" stroke={accent} strokeOpacity=".25" />
      </motion.svg>

      {/* Iris */}
      <svg viewBox="0 0 400 400"
        fill="none" className="absolute inset-0 h-full w-full" style={{ filter: `drop-shadow(0 0 30px ${accent})` }}>
        <defs>
          <radialGradient id={iris} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="22%" stopColor="#dffcff" />
            <stop offset="55%" stopColor={accent} />
            <stop offset="85%" stopColor="#2a6bff" />
            <stop offset="100%" stopColor="#0a0a2a" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="110" fill={`url(#${iris})`} />
        {/* Crystalline fibres */}
        {Array.from({ length: 48 }, (_, i) => {
          const a = (i / 48) * Math.PI * 2;
          const r1 = 34 + (i % 3) * 6;
          const r2 = 100 - (i % 4) * 8;
          return (
            <line
              key={i}
              x1={200 + Math.cos(a) * r1}
              y1={200 + Math.sin(a) * r1}
              x2={200 + Math.cos(a) * r2}
              y2={200 + Math.sin(a) * r2}
              stroke="#ffffff"
              strokeOpacity={i % 2 ? 0.55 : 0.25}
              strokeWidth="1"
            />
          );
        })}
        <circle cx="200" cy="200" r="110" stroke="#ffffff" strokeOpacity=".8" strokeWidth="2" />
        <circle cx="200" cy="200" r="26" fill="#0a0a2a" stroke={accent} strokeWidth="2" />
        <circle cx="188" cy="188" r="7" fill="#ffffff" />
      </svg>
    </div>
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
