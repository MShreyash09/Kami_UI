"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface NotFoundProps {
  /** Big error code. A "0" in it is drawn as the moon. */
  code?: string;
  title?: string;
  message?: string;
  /** Vertical kanji down the side. */
  kanji?: string;
  /** Where the main button goes. */
  homeHref?: string;
  homeLabel?: string;
  /** Extra links or buttons next to the main one. */
  children?: ReactNode;
  /** Fill the screen. false renders a card that fits its parent. */
  fullScreen?: boolean;
  /** Torii, button and kanji colour. */
  accent?: string;
  className?: string;
}

// Fixed positions, so server and client render the same scene.
const STARS = [[8, 12], [17, 34], [26, 8], [38, 22], [61, 10], [72, 28], [83, 14], [93, 38], [52, 4], [5, 52], [90, 58], [31, 44]];
const FIRES = [[12, 62, 0], [22, 38, 1.2], [80, 44, 0.6], [88, 70, 1.8]];
const PETALS = [[6, 0, 11], [19, 4, 14], [34, 1.5, 12], [55, 6, 15], [68, 2.5, 10], [79, 8, 13], [92, 5, 12]];

/** A 404 page: the page was spirited away (神隠し) through a torii gate under a full moon. */
export function NotFound({
  code = "404",
  title = "This page was spirited away",
  message = "You walked through the gate and the path vanished behind you. The page may have moved, or it never existed.",
  kanji = "神隠し",
  homeHref = "/",
  homeLabel = "Return home",
  children,
  fullScreen = true,
  accent = "#e5484d",
  className = "",
}: NotFoundProps) {
  const reduce = useReducedMotion();
  const Root = fullScreen ? "main" : "div";
  const Title = fullScreen ? "h1" : "h2";

  return (
    <Root
      className={`@container relative isolate flex w-full flex-col items-center justify-center overflow-hidden bg-[linear-gradient(#07061a,#1b1440_60%,#3a1c4a)] px-6 py-16 text-center text-[#f4eee4] ${fullScreen ? "min-h-dvh" : "min-h-[30rem] rounded-2xl"} ${className}`}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {STARS.map(([x, y], i) => (
          <motion.span
            key={i}
            className="absolute size-1 rounded-full bg-white"
            style={{ left: `${x}%`, top: `${y}%` }}
            animate={reduce ? undefined : { opacity: [0.2, 0.9, 0.2] }}
            transition={{ duration: 2 + (i % 4), repeat: Infinity, delay: i * 0.3 }}
          />
        ))}
        {FIRES.map(([x, y, delay]) => (
          <motion.span
            key={x}
            className="absolute size-4 rounded-full bg-[#9fe8ff] shadow-[0_0_24px_10px_rgba(80,170,255,.45)]"
            style={{ left: `${x}%`, top: `${y}%` }}
            animate={reduce ? undefined : { y: [0, -22, 0], x: [0, 10, 0], scale: [1, 1.25, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay }}
          />
        ))}
        {!reduce &&
          PETALS.map(([x, delay, duration]) => (
            <motion.span
              key={x}
              className="absolute -top-4 h-2 w-3 rounded-[100%_0] bg-[#ffb7cc]"
              style={{ left: `${x}%` }}
              initial={{ opacity: 0 }}
              animate={{ top: ["-4%", "104%"], x: [0, 40, -10, 30], rotate: [0, 360], opacity: 0.8 }}
              transition={{ duration, delay, repeat: Infinity, ease: "linear" }}
            />
          ))}
      </div>

      <span
        aria-hidden
        className="absolute right-4 top-6 font-jp text-2xl font-extrabold tracking-widest [writing-mode:vertical-rl] @lg:right-10 @lg:text-4xl"
        style={{ color: accent }}
      >
        {kanji}
      </span>

      <p className="flex items-center justify-center gap-[2cqw] text-[clamp(5rem,26cqw,14rem)] font-black leading-none">
        <span className="sr-only">Error {code}</span>
        {[...code].map((c, i) =>
          c === "0" ? (
            <motion.span
              key={i}
              aria-hidden
              className="relative inline-block size-[0.85em] rounded-full bg-[radial-gradient(circle_at_35%_35%,#fffdf2,#ffe3a3_60%,#e8b866)] shadow-[0_0_60px_12px_rgba(255,221,150,.4)]"
              animate={reduce ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" fill={accent}>
                {/* Torii gate against the moon */}
                <path d="M12 30Q50 40 88 30L86 39Q50 48 14 39ZM21 49H79V55H21ZM28 40H35L33 86H25ZM65 40H72L75 86H67ZM47 43H53V50H47Z" />
              </svg>
            </motion.span>
          ) : (
            <span key={i} aria-hidden className="drop-shadow-[0_6px_0_rgba(0,0,0,.45)]">
              {c}
            </span>
          ),
        )}
      </p>

      <Title className="mt-8 text-2xl font-extrabold @lg:text-4xl">{title}</Title>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#f4eee4]/75 @lg:text-base">{message}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <a
          href={homeHref}
          className="rounded-lg px-6 py-3 font-semibold text-white shadow-[4px_4px_0_rgba(0,0,0,.5)] transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          style={{ background: accent }}
        >
          {homeLabel}
        </a>
        {children}
      </div>
    </Root>
  );
}
