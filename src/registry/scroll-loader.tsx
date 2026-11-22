"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface ScrollLoaderProps {
  /** While true, the scroll is shown. When it turns false, the content wipes in. */
  loading: boolean;
  /** Shows the failed seal instead of loading. */
  error?: boolean;
  /** The content to reveal. */
  children?: ReactNode;
  /** Number of text-line strokes to paint. Match it to your content. */
  lines?: number;
  /** Paint an ink-wash block for an image above the text. */
  image?: boolean;
  /** Vertical label on the scroll. */
  label?: string;
  /** Seal text when `error` is true. */
  errorLabel?: string;
  /** Paper colour. Defaults to washi in light mode, indigo in dark mode (follows CSS color-scheme). */
  paper?: string;
  /** Ink colour. */
  ink?: string;
  className?: string;
}

const EASE = [0.65, 0, 0.35, 1] as const;
const UNROLL = 0.3; // when the cord snaps and the scroll opens, in s
const WIDTHS = [94, 86, 97, 72, 90, 80, 95, 64];

/** A shinobi scroll (巻物) skeleton loader: it unrolls, ink placeholders are brushed onto it, and your content wipes in from the right. */
export function ScrollLoader({
  loading,
  error = false,
  children,
  lines = 4,
  image = false,
  label = "読込中",
  errorLabel = "失敗",
  paper = "light-dark(#f3e9d2, #1d1a33)",
  ink = "light-dark(#1a1410, #e9e2d0)",
  className = "",
}: ScrollLoaderProps) {
  const reduce = useReducedMotion();
  const id = `brush-${useId().replace(/:/g, "")}`;
  const busy = loading || error;

  return (
    <div className={`relative ${className}`} aria-busy={loading}>
      <span role="status" className="sr-only">
        {error ? "Failed to load." : loading ? "Loading…" : ""}
      </span>

      {/* Dry-brush texture: horizontal streaks cut into the ink, then the edges are roughened. */}
      <svg aria-hidden width="0" height="0" className="absolute">
        <filter id={id} x="-5%" y="-30%" width="110%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.7" numOctaves="2" seed="4" result="streak" />
          <feColorMatrix in="streak" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -0.45" result="mask" />
          <feComposite in="SourceGraphic" in2="mask" operator="in" result="dry" />
          <feTurbulence type="fractalNoise" baseFrequency="0.7" seed="9" result="grain" />
          <feDisplacementMap in="dry" in2="grain" scale="3" />
        </filter>
      </svg>

      <AnimatePresence mode="wait" initial={false}>
        {busy ? (
          <motion.div
            key="scroll"
            aria-hidden
            className="relative px-2 py-3"
            // The ink soaks into the paper as the scroll goes.
            exit={reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(6px)", scale: 0.98 }}
            transition={{ duration: 0.3 }}
          >
            {/* Paper, opening from the centre */}
            <motion.div
              className="relative overflow-hidden rounded-[3px] py-7 pl-10 pr-16"
              style={{
                backgroundColor: paper,
                color: ink,
                // Shading where the paper curls round the rods, and faint washi fibres.
                backgroundImage:
                  "linear-gradient(to right, rgb(0 0 0 / .22), transparent 7%, transparent 93%, rgb(0 0 0 / .22)), radial-gradient(rgb(128 128 128 / .14) 1px, transparent 1.2px)",
                backgroundSize: "100% 100%, 7px 9px",
                boxShadow: "0 10px 30px -12px rgb(0 0 0 / .5)",
              }}
              initial={reduce ? false : { clipPath: "inset(0 50% 0 50%)" }}
              animate={{ clipPath: "inset(0 0% 0 0%)" }}
              transition={{ delay: UNROLL, duration: 0.6, ease: EASE }}
            >
              <div className="flex flex-col gap-3.5">
                {image && <Wash id={id} reduce={!!reduce} error={error} />}
                <Stroke id={id} width={58} height={22} i={0} reduce={!!reduce} error={error} />
                {Array.from({ length: lines }, (_, i) => (
                  <Stroke key={i} id={id} width={WIDTHS[i % WIDTHS.length]} height={11} i={i + 1} reduce={!!reduce} error={error} />
                ))}
              </div>

              {/* Gold label down the right edge */}
              <motion.span
                className="absolute right-5 top-6 font-extrabold [writing-mode:vertical-rl]"
                style={{ color: "#c9a227", fontFamily: "'Shippori Mincho', 'Noto Serif JP', serif", letterSpacing: "0.3em" }}
                animate={reduce || error ? { opacity: error ? 0.35 : 1 } : { opacity: [0.45, 1, 0.45] }}
                transition={{ duration: 1.8, repeat: reduce || error ? 0 : Infinity }}
              >
                {label}
              </motion.span>

              <Seal error={error} errorLabel={errorLabel} reduce={!!reduce} />
            </motion.div>

            <Rod to="0%" reduce={!!reduce} />
            <Rod to="100%" reduce={!!reduce} />

            {/* The red cord holding the scroll shut snaps */}
            {!reduce && (
              <motion.span
                className="absolute left-1/2 top-1/2 h-2 w-12 rounded-full"
                style={{ x: "-50%", y: "-50%", background: "#c1121f", boxShadow: "0 1px 2px rgb(0 0 0 / .4)" }}
                initial={{ scaleX: 1, opacity: 1 }}
                animate={{ scaleX: [1, 1.35, 0], opacity: [1, 1, 0] }}
                transition={{ duration: UNROLL, times: [0, 0.7, 1] }}
              />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="content"
            // Revealed right to left, the way a scroll is read.
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 0 100%)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0 0 0%)" }}
            transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** A wooden roller with gold caps. Starts at the centre and rolls out to `to`. */
function Rod({ to, reduce }: { to: string; reduce: boolean }) {
  return (
    <motion.div
      className="absolute inset-y-0 w-4 rounded-full"
      style={{
        x: "-50%",
        background: "linear-gradient(to right, #3b2210, #8a5a2b 40%, #c69155 55%, #4a2a12)",
        boxShadow: "0 4px 10px -2px rgb(0 0 0 / .5)",
      }}
      initial={reduce ? false : { left: "50%" }}
      animate={{ left: to }}
      transition={{ delay: UNROLL, duration: 0.6, ease: EASE }}
    >
      {["top-0", "bottom-0"].map((pos) => (
        <span
          key={pos}
          className={`absolute left-1/2 h-2.5 w-6 -translate-x-1/2 rounded-sm ${pos}`}
          style={{ background: "linear-gradient(to right, #7a5a12, #f1d27a 45%, #b8901f)" }}
        />
      ))}
    </motion.div>
  );
}

/** One brush stroke: thick where the brush lands, tapering out. Repaints in a loop while loading. */
function Stroke({ id, width, height, i, reduce, error }: { id: string; width: number; height: number; i: number; reduce: boolean; error: boolean }) {
  const still = reduce || error;
  return (
    <motion.svg
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      style={{ width: `${width}%`, height, opacity: error ? 0.25 : undefined }}
      initial={still ? false : { clipPath: "inset(0 100% 0 0)" }}
      animate={
        still
          ? { clipPath: "inset(0 0% 0 0)", opacity: error ? 0.25 : 0.5 }
          : { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)", "inset(0 0% 0 0)", "inset(0 0% 0 0)"], opacity: [1, 1, 1, 0] }
      }
      transition={
        still ? { duration: 0 } : { delay: UNROLL + 0.45 + i * 0.12, duration: 2.6, times: [0, 0.3, 0.8, 1], ease: "easeOut", repeat: Infinity }
      }
    >
      <path d="M2 5 C2 1 8 1.4 20 2.4 L95 4 Q100 5 95 6 L20 7.6 C8 8.6 2 9 2 5 Z" fill="currentColor" style={{ filter: `url(#${id})` }} />
    </motion.svg>
  );
}

/** An ink-wash block standing in for an image. */
function Wash({ id, reduce, error }: { id: string; reduce: boolean; error: boolean }) {
  const style: CSSProperties = { filter: `url(#${id})` };
  return (
    <motion.svg
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      className="mb-1 h-32 w-full"
      animate={reduce || error ? { opacity: error ? 0.1 : 0.18 } : { opacity: [0.1, 0.24, 0.1] }}
      transition={{ duration: 2.2, repeat: reduce || error ? 0 : Infinity, delay: UNROLL + 0.4 }}
    >
      <rect x="1" y="1" width="98" height="38" rx="1.5" fill="currentColor" style={style} />
      {/* A few mountain strokes, sumi-e style */}
      <path d="M4 36 L28 14 L40 24 L58 8 L84 32 L96 36 Z" fill="currentColor" opacity=".6" style={style} />
    </motion.svg>
  );
}

/** The red hanko in the corner. Breathes while loading, stamps 失敗 on error. */
function Seal({ error, errorLabel, reduce }: { error: boolean; errorLabel: string; reduce: boolean }) {
  return (
    <motion.span
      key={error ? "fail" : "seal"}
      className="absolute bottom-4 right-4 grid place-items-center rounded-[3px] border-2 px-1 py-0.5 font-extrabold leading-none [writing-mode:vertical-rl]"
      style={{
        color: "#d62828",
        borderColor: "#d62828",
        fontFamily: "'Shippori Mincho', 'Noto Serif JP', serif",
        fontSize: error ? "1.25rem" : "0.8rem",
        rotate: -8,
      }}
      initial={error && !reduce ? { scale: 2.4, opacity: 0 } : false}
      animate={error || reduce ? { scale: 1, opacity: 1 } : { scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
      transition={error ? { duration: 0.35, ease: [0.2, 0, 0, 1] } : { duration: 1.8, repeat: reduce ? 0 : Infinity }}
    >
      {error ? errorLabel : "巻"}
    </motion.span>
  );
}
