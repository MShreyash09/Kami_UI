"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface ShurikenLoaderProps {
  /** Show the loader while true. Leave it out to wait for the page's load event. */
  loading?: boolean;
  /** Cover the whole screen. false renders the shuriken in place, then swaps in `children`. */
  fullScreen?: boolean;
  /** Content shown once loading is done, when fullScreen is false. */
  children?: ReactNode;
  /** Shuriken size in px. */
  size?: number;
  /** Seconds per turn. */
  spin?: number;
  /** Steel colour. */
  color?: string;
  /** Colour of the cord wrapped round the centre ring. */
  accent?: string;
  /** Full-screen backdrop colour. */
  background?: string;
  /** Text read by screen readers, and shown under the shuriken. */
  label?: string;
  className?: string;
}

/** A spinning shuriken that waits for loading to finish, then is thrown off screen. */
export function ShurikenLoader({
  loading,
  fullScreen = true,
  children,
  size = 72,
  spin = 0.6,
  color = "#cfd6e0",
  accent = "#e0245e",
  background = "#0b0a10",
  label = "Loading",
  className = "",
}: ShurikenLoaderProps) {
  const reduce = useReducedMotion();
  const [pageLoaded, setPageLoaded] = useState(false);
  useEffect(() => {
    if (loading !== undefined) return;
    if (document.readyState === "complete") return setPageLoaded(true);
    const on = () => setPageLoaded(true);
    window.addEventListener("load", on);
    return () => window.removeEventListener("load", on);
  }, [loading]);
  const busy = loading ?? !pageLoaded;

  const spinner = (
    <div role="status" aria-live="polite" className={`flex flex-col items-center gap-4 ${className}`}>
      {/* Thrown off to the right when loading ends */}
      <motion.div
        exit={reduce ? { opacity: 0 } : { x: "70vw", y: "-20vh", rotate: 900, scale: 0.6, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.5, 0, 0.9, 0.5] }}
        style={{ width: size, height: size, color }}
      >
        <div className={reduce ? "" : "animate-spin"} style={{ animationDuration: `${spin}s` }}>
          <Shuriken accent={accent} trails={!reduce} className="block size-full" />
        </div>
      </motion.div>
      <motion.span exit={{ opacity: 0 }} className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color }}>
        {label}
        <span aria-hidden className="ml-1 font-jp tracking-normal opacity-70">読込中</span>
      </motion.span>
    </div>
  );

  if (!fullScreen) return <AnimatePresence mode="wait">{busy ? <motion.div key="load">{spinner}</motion.div> : <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{children}</motion.div>}</AnimatePresence>;

  return (
    <AnimatePresence>
      {busy && (
        <motion.div
          key="shuriken-loader"
          className="fixed inset-0 z-[9998] grid place-items-center"
          style={{ background }}
          exit={{ opacity: 0, transition: { delay: reduce ? 0 : 0.3, duration: 0.4 } }}
        >
          {spinner}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Four-bladed steel shuriken with bevelled faces and a cord-wrapped ring. Uses currentColor for the steel. */
export function Shuriken({ accent = "#e0245e", trails = false, className = "" }: { accent?: string; trails?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={{ overflow: "visible" }} aria-hidden>
      <defs>
        <mask id={`hole-${id}`}>
          <rect x="-50" y="-50" width="100" height="100" fill="#fff" />
          <circle r="4.5" fill="#000" />
        </mask>
      </defs>
      {/* Speed trails that ride along with the spin */}
      {trails && (
        <g fill="none" stroke="currentColor" strokeLinecap="round" opacity=".28">
          <circle r="44" strokeWidth="2" pathLength={100} strokeDasharray="14 11" />
          <circle r="34" strokeWidth="1.2" pathLength={100} strokeDasharray="8 17" strokeDashoffset="6" />
        </g>
      )}
      <g mask={`url(#hole-${id})`}>
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            {/* Lit and shaded halves of each blade give it a bevelled edge */}
            <path d="M0 -47Q-3 -24 -11 -11L0 0L11 -11Q3 -24 0 -47Z" fill="currentColor" />
            <path d="M0 -47Q3 -24 11 -11L0 0Z" fill="#000" opacity=".32" />
            <path d="M0 -47L0 -14" stroke="#fff" strokeOpacity=".5" strokeWidth=".8" />
          </g>
        ))}
        <circle r="12" fill="currentColor" />
        <circle r="12" fill="none" stroke={accent} strokeWidth="3.5" strokeDasharray="3 1.6" />
        <circle r="7.5" fill="#000" opacity=".25" />
      </g>
    </svg>
  );
}
