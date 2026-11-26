"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface MangekyouSharinganProps {
  /** Set to true to awaken the eye. Set it back to false in `onComplete`. */
  open: boolean;
  /** Fires when the pupil fills the screen. Swap content here. */
  onSwap?: () => void;
  /** Fires once the last feather is gone. */
  onComplete?: () => void;
  /** Name in kanji, shown vertically. */
  sigil?: string;
  /** Name in English. */
  sigilLabel?: string;
  /** Pattern revealed when the eye awakens. Defaults to an original three-blade pinwheel. */
  emblem?: ReactNode;
  /** Optional sound played as the eye opens. Bring your own file. */
  audioSrc?: string;
  /** Playback speed multiplier. 2 = twice as fast. */
  speed?: number;
  /** Iris and glow colour. */
  accent?: string;
}

type Phase = "idle" | "veil" | "open" | "awaken" | "dive" | "scatter";

// Timeline in ms at speed 1.
const T = { awaken: 1400, dive: 3400, swap: 4200, end: 5100 };

export function MangekyouSharingan({
  open,
  onSwap,
  onComplete,
  sigil = "万華鏡写輪眼",
  sigilLabel = "Mangekyō Sharingan",
  emblem,
  audioSrc,
  speed = 1,
  accent = "#e01b24",
}: MangekyouSharinganProps) {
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
      setPhase("open");
      at(T.awaken, () => setPhase("awaken"));
      at(T.dive, () => setPhase("dive"));
      at(T.swap, () => {
        swap();
        setPhase("scatter");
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
  const eyeUp = phase === "open" || phase === "awaken" || phase === "dive";

  if (!mounted) return null;
  // Portal to <body> so a transformed or filtered ancestor can't trap the fixed overlay.
  return createPortal(
    <AnimatePresence onExitComplete={() => cb.current.onComplete?.()}>
      {visible && (
        <motion.div
          key="sharingan"
          ref={overlay}
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[9999] overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.15 : sec(300) }}
          onClick={skip}
        >
          <span className="sr-only">
            {sigilLabel}. Press Escape to skip.
          </span>
          {/* Clicks bubble to the overlay's onClick, which skips. */}
          <button
            type="button"
            data-kami-skip
            className="absolute bottom-6 right-6 z-50 rounded-full border border-white/40 bg-black/60 px-4 py-2 font-mono text-xs uppercase tracking-widest text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Skip
          </button>

          {(eyeUp || phase === "veil") && (
            <div
              aria-hidden
              className="absolute inset-0"
              style={{ background: `radial-gradient(ellipse at center, ${accent}22 0%, #0a0000 55%, #000 100%), #000` }}
            />
          )}

          {eyeUp && (
            <>
              {/* Awakening shockwave */}
              {phase === "awaken" && (
                <motion.div
                  aria-hidden
                  className="absolute left-1/2 top-1/2 size-24 rounded-full"
                  style={{ x: "-50%", y: "-50%", border: `2px solid ${accent}`, boxShadow: `0 0 40px ${accent}` }}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: [0.5, 0.5, 24], opacity: [0, 1, 0] }}
                  transition={{ duration: sec(1300), times: [0, 0.55, 1], ease: "easeOut" }}
                />
              )}

              {/* The eye. On dive it scales until the pupil swallows the screen. */}
              <motion.div
                aria-hidden
                className="absolute inset-0 flex items-center justify-center"
                initial={{ scale: 1 }}
                animate={phase === "dive" ? { scale: 70 } : { scale: 1 }}
                transition={{ duration: sec(T.swap - T.dive), ease: [0.7, 0, 0.9, 0.3] }}
              >
                <SharinganEye
                  phase={phase}
                  accent={accent}
                  sec={sec}
                  emblem={emblem}
                  className="w-[min(86vw,760px)]"
                />
              </motion.div>

              {/* Name, written down the right edge */}
              {phase === "awaken" && (
                <motion.div
                  aria-hidden
                  className="absolute right-[6vw] top-1/2 flex -translate-y-1/2 items-start gap-3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: sec(1000), duration: sec(500) }}
                >
                  <span
                    className="font-mono text-xs uppercase text-white/60 [writing-mode:vertical-rl] md:text-sm"
                    style={{ letterSpacing: "0.5em" }}
                  >
                    {sigilLabel}
                  </span>
                  <span
                    className="font-extrabold leading-none text-white [writing-mode:vertical-rl]"
                    style={{
                      fontFamily: "'Shippori Mincho', 'Noto Serif JP', serif",
                      fontSize: "clamp(2rem, 5.5vw, 4.25rem)",
                      textShadow: `0 0 28px ${accent}`,
                    }}
                  >
                    {sigil}
                  </span>
                </motion.div>
              )}
            </>
          )}

          {phase === "scatter" && <Feathers accent={accent} sec={sec} />}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/** Black crow feathers burst outward while the darkness lifts. */
function Feathers({ accent, sec }: { accent: string; sec: (ms: number) => number }) {
  const feathers = useMemo(
    () =>
      Array.from({ length: 40 }, () => {
        const a = Math.random() * Math.PI * 2;
        const d = 45 + Math.random() * 45;
        return {
          x: Math.cos(a) * d,
          y: Math.sin(a) * d,
          rotate: Math.random() * 720 - 360,
          size: 40 + Math.random() * 60,
          delay: Math.random() * 160,
        };
      }),
    [],
  );
  return (
    <>
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-black"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ delay: sec(120), duration: sec(650), ease: "easeOut" }}
      />
      {feathers.map((f, i) => (
        <motion.svg
          key={i}
          aria-hidden
          viewBox="-10 -20 20 40"
          className="absolute left-1/2 top-1/2"
          style={{ width: f.size / 2, height: f.size, marginLeft: -f.size / 4, marginTop: -f.size / 2 }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.6 }}
          animate={{ x: `${f.x}vw`, y: `${f.y}vh`, rotate: f.rotate, opacity: [1, 1, 0], scale: 1.4 }}
          transition={{ delay: sec(f.delay), duration: sec(800), ease: [0.1, 0.7, 0.3, 1] }}
        >
          <path d="M0 -19 Q8 -6 1 18 L0 20 L-1 18 Q-8 -6 0 -19Z" fill="#050505" stroke={accent} strokeOpacity=".9" strokeWidth=".8" />
          <path d="M0 -15 L0 18" stroke="#2a2a2a" strokeWidth=".8" />
        </motion.svg>
      ))}
    </>
  );
}

function Tomoe() {
  return (
    <g>
      <circle r="7" />
      <path d="M-7 0 Q-9 -15 7 -19 Q-1 -11 0 -7 Z" />
    </g>
  );
}

/** An original pinwheel: three hooked blades around the pupil. */
function PinwheelPattern() {
  return (
    <g fill="#0a0000">
      <circle r="12" />
      {[0, 120, 240].map((r) => (
        <path key={r} transform={`rotate(${r})`} d="M0 -10 Q30 -22 46 -52 Q50 -24 30 -6 Q18 2 6 4 Z" />
      ))}
      <circle r="40" fill="none" stroke="#0a0000" strokeWidth="2.5" strokeDasharray="22 40" />
    </g>
  );
}

/** The eye: lids part, three tomoe spin up, then the pattern awakens. */
export function SharinganEye({
  phase = "awaken",
  accent = "#e01b24",
  sec = (ms: number) => ms / 1000,
  emblem,
  className = "",
}: {
  phase?: Phase;
  accent?: string;
  sec?: (ms: number) => number;
  emblem?: ReactNode;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const lid = `lid-${id}`;
  const iris = `iris-${id}`;
  const awake = phase === "awaken" || phase === "dive";
  const closed = "M-170 0 Q0 0 170 0 Q0 0 -170 0 Z";
  const opened = "M-170 0 Q0 -150 170 0 Q0 150 -170 0 Z";

  return (
    <svg viewBox="-180 -100 360 200" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <clipPath id={lid}>
          <motion.path
            initial={{ d: closed }}
            animate={{ d: phase === "open" ? [closed, opened, closed, opened] : opened }}
            transition={{ duration: sec(1100), times: [0, 0.45, 0.6, 1], ease: "easeInOut" }}
          />
        </clipPath>
        <radialGradient id={iris}>
          <stop offset="0%" stopColor="#ff4d4d" />
          <stop offset="55%" stopColor={accent} />
          <stop offset="90%" stopColor="#7a0008" />
          <stop offset="100%" stopColor="#1a0000" />
        </radialGradient>
      </defs>

      <g clipPath={`url(#${lid})`}>
        <rect x="-180" y="-100" width="360" height="200" fill="#e8e2dc" />
        <ellipse cx="0" cy="-30" rx="170" ry="40" fill="#000" opacity=".25" />

        {/* Iris and pupil */}
        <circle r="68" fill={`url(#${iris})`} style={{ filter: `drop-shadow(0 0 14px ${accent})` }} />
        <circle r="68" stroke="#0a0000" strokeWidth="3" />
        <circle r="44" stroke="#0a0000" strokeOpacity=".55" strokeWidth="1.2" />

        {/* Three tomoe: slow turn, then a frantic spin that blurs into the pattern */}
        <motion.g
          fill="#0a0000"
          initial={{ rotate: 0, opacity: 1 }}
          animate={
            awake
              ? { rotate: 1800, opacity: [1, 1, 0], filter: ["blur(0px)", "blur(2px)", "blur(4px)"] }
              : { rotate: 120 }
          }
          transition={{ duration: sec(awake ? 1100 : 1400), ease: awake ? [0.5, 0, 1, 1] : "easeInOut" }}
        >
          <circle r="9" />
          {[0, 120, 240].map((r) => (
            <g key={r} transform={`rotate(${r}) translate(0 -44) rotate(90)`}>
              <Tomoe />
            </g>
          ))}
        </motion.g>

        {/* The awakened pattern */}
        {awake && (
          <motion.g
            initial={{ rotate: -540, opacity: 0, scale: 0.4 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            transition={{ delay: sec(700), duration: sec(800), ease: [0.16, 1, 0.3, 1] }}
          >
            {emblem ?? <PinwheelPattern />}
          </motion.g>
        )}

        {/* Wet highlight */}
        <ellipse cx="-26" cy="-30" rx="12" ry="7" fill="#fff" opacity=".7" />
      </g>

      {/* Lash line */}
      <motion.path
        initial={{ d: closed }}
        animate={{ d: phase === "open" ? [closed, opened, closed, opened] : opened }}
        transition={{ duration: sec(1100), times: [0, 0.45, 0.6, 1], ease: "easeInOut" }}
        stroke="#000"
        strokeWidth="6"
        strokeLinejoin="round"
      />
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
