"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface EntenLoaderProps {
  /** Show the loader while true. Leave it out to wait for the page's load event. */
  loading?: boolean;
  /** Cover the whole screen. false renders in place, then swaps in `children`. */
  fullScreen?: boolean;
  /** Content shown once loading is done, when fullScreen is false. */
  children?: ReactNode;
  /** Height of the artwork in px. */
  size?: number;
  /** The draw and the goldfish always play for at least this long (ms), even on a fast load. */
  minDuration?: number;
  /** Full-screen backdrop colour. */
  background?: string;
  /** Text shown under the sword and announced to screen readers. */
  label?: string;
  className?: string;
}

// Snap shut, fish dart off, then the cover fades.
const CLOSE_MS = 650;

/** The sword appears, is drawn partway, three goldfish circle it until loading ends, then it snaps shut. */
export function EntenLoader({
  loading,
  fullScreen = true,
  children,
  size = 260,
  minDuration = 1800,
  background = "#0b0a10",
  label = "Loading",
  className = "",
}: EntenLoaderProps) {
  const [pageLoaded, setPageLoaded] = useState(false);
  useEffect(() => {
    if (loading !== undefined) return;
    if (document.readyState === "complete") return setPageLoaded(true);
    const on = () => setPageLoaded(true);
    window.addEventListener("load", on);
    return () => window.removeEventListener("load", on);
  }, [loading]);
  const busy = loading ?? !pageLoaded;

  const [shown, setShown] = useState(busy);
  const [closing, setClosing] = useState(false);
  const started = useRef(0);
  useEffect(() => {
    if (busy) {
      started.current = performance.now();
      setShown(true);
      setClosing(false);
      return;
    }
    if (!shown) return;
    const wait = Math.max(0, minDuration - (performance.now() - started.current));
    const t1 = setTimeout(() => setClosing(true), wait);
    const t2 = setTimeout(() => setShown(false), wait + CLOSE_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);

  const art = (
    <div role="status" aria-live="polite" className={`flex flex-col items-center gap-3 ${className}`}>
      <Enten closing={closing} style={{ height: size }} />
      <motion.span
        animate={{ opacity: closing ? 0 : 1 }}
        className="font-mono text-xs uppercase tracking-[0.3em] text-[#e9e3d6]/80"
      >
        {label}
        <span aria-hidden className="ml-1 font-jp tracking-normal opacity-70">淵天</span>
      </motion.span>
    </div>
  );

  if (!fullScreen)
    return (
      <AnimatePresence mode="wait">
        {shown ? (
          <motion.div key="load" exit={{ opacity: 0 }}>
            {art}
          </motion.div>
        ) : (
          <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    );

  return (
    <AnimatePresence>
      {shown && (
        <motion.div
          key="enten-loader"
          className="fixed inset-0 z-[9998] grid place-items-center"
          style={{ background }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
        >
          {art}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

type Phase = "appear" | "draw" | "orbit";
const DRAW = 50; // How far the blade comes out, in artwork units.
const ORBIT = { cx: 0, cy: -20, r: 92 };

/**
 * The sword on its own: it appears, is drawn partway, and three goldfish circle it for as long as it's mounted.
 * Set `closing` to snap it shut and send the fish darting off.
 */
export function Enten({ closing = false, className = "", style }: { closing?: boolean; className?: string; style?: CSSProperties }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(reduce ? "orbit" : "appear");
  useEffect(() => {
    if (reduce) return setPhase("orbit");
    const a = setTimeout(() => setPhase("draw"), 450);
    const b = setTimeout(() => setPhase("orbit"), 1100);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [reduce]);

  const drawn = phase !== "appear" && !closing;
  const fish = phase === "orbit";
  const slide = closing ? { duration: 0.14, ease: [0.7, 0, 1, 0.5] as const } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <motion.svg
      viewBox="-150 -175 300 335"
      className={className}
      style={{ overflow: "visible", ...style }}
      aria-hidden
      initial={reduce ? false : { opacity: 0, scale: 0.92, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <style>{CSS}</style>
      <Defs id={id} />
      {/* Soft pool of water light behind the sword, so the black lacquer reads on dark pages */}
      <circle cx={ORBIT.cx} cy={ORBIT.cy} r={ORBIT.r + 40} fill={`url(#enten-pool-${id})`} />

      {/* Black aura: ink-dark wisps flowing up both sides of the drawn blade, behind it and under the guard */}
      <motion.g
        initial={false}
        animate={{ opacity: drawn ? 1 : 0 }}
        transition={drawn ? { delay: 0.35, duration: 0.5 } : { duration: 0.12 }}
      >
        <ellipse cx="0" cy="-30" rx="30" ry="44" fill={`url(#enten-haze-${id})`} />
        <g style={{ filter: "drop-shadow(0 0 1.5px #c0262d) drop-shadow(0 0 6px #000)" }}>
          {[1, -1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              {FLAMES.map(([d, o], i) => (
                <path key={i} d={d} fill="#050507" opacity={o} className={reduce ? "" : "enten-flame"} style={{ animationDelay: `${-i * 0.37 - (side < 0 ? 0.6 : 0)}s`, animationDuration: `${1.1 + i * 0.25}s` }} />
              ))}
              {WISPS.map((d, i) => (
                <path key={`w${i}`} d={d} fill="none" stroke="#050507" strokeWidth="1.3" strokeLinecap="round" className={reduce ? "" : "enten-wisp"} style={{ animationDelay: `${-i * 0.5 - (side < 0 ? 0.3 : 0)}s` }} />
              ))}
            </g>
          ))}
        </g>
      </motion.g>

      {/* Blade: drawn under the scabbard, so only the part pulled out shows */}
      <motion.g initial={false} animate={{ y: drawn ? -DRAW : 0 }} transition={slide}>
        <path d="M-4.5 -6H4.5V124H-4.5Z" fill={`url(#enten-steel-${id})`} />
        <path d="M1.6 -6q2 5 0 10t0 10t0 10t0 10t0 10" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth=".9" />
        {!reduce && drawn && <rect x="-4.5" y="-6" width="9" height="56" fill={`url(#enten-glint-${id})`} className="enten-glint" />}
      </motion.g>

      {/* Scabbard */}
      <path d="M-7.5 0H7.5L7 140Q0 147 -7 140Z" fill="#121218" stroke="#4b4f63" strokeWidth=".8" />
      <rect x="-4.5" y="6" width="2" height="128" fill="#fff" opacity=".12" />
      <path d="M-7 132H7L7 140Q0 147 -7 140Z" fill="#2b2b33" />
      <rect x="-8.5" y="-1" width="17" height="6" rx="1.2" fill="#2b2b33" />
      <rect x="-8.5" y="-1" width="17" height="1.6" fill="#55555f" />

      {/* Hilt: habaki, guard, collar, wrapped grip, pommel */}
      <motion.g initial={false} animate={{ y: drawn ? -DRAW : 0 }} transition={slide}>
        <rect x="-5.6" y="-8" width="11.2" height="9" rx="1" fill="#c99a3d" />
        <rect x="-5.6" y="-8" width="3" height="9" fill="#f2cf7a" opacity=".7" />
        <rect x="-21" y="-18" width="42" height="10" rx="3.5" fill="#26262e" stroke="#4b4f63" strokeWidth=".8" />
        <rect x="-20" y="-18" width="40" height="3" rx="1.5" fill="#4a4a56" />
        <rect x="-7.5" y="-25" width="15" height="7" rx="1" fill="#2b2b33" />
        <rect x="-7" y="-100" width="14" height="75" fill="#16161d" stroke="#4b4f63" strokeWidth=".8" />
        {Array.from({ length: 7 }, (_, k) => {
          const y = -94 + k * 10.6;
          return <path key={k} d={`M0 ${y - 3.6}L3.3 ${y}L0 ${y + 3.6}L-3.3 ${y}Z`} fill="#e9e3d6" />;
        })}
        <rect x="-7" y="-100" width="2" height="75" fill="#fff" opacity=".08" />
        <rect x="-7.8" y="-107" width="15.6" height="8" rx="2.2" fill="#2b2b33" />
        <rect x="-7" y="-107" width="14" height="2" rx="1" fill="#55555f" />
      </motion.g>

      {/* Flash where the blade slams home */}
      <AnimatePresence>
        {closing && !reduce && (
          <motion.circle
            key="flash"
            cx="0"
            cy="0"
            fill={`url(#enten-flash-${id})`}
            initial={{ r: 4, opacity: 1 }}
            animate={{ r: 60, opacity: 0 }}
            transition={{ delay: 0.12, duration: 0.45, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>

      {/* Three goldfish circling the sword. They grow in when the blade is out and dart outward when it closes. */}
      <g transform={`translate(${ORBIT.cx} ${ORBIT.cy})`}>
        <motion.g
          initial={false}
          animate={closing ? { scale: 2.4, opacity: 0 } : fish ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
          transition={closing ? { duration: 0.45, ease: [0.5, 0, 0.9, 0.6] } : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <g className={reduce ? "" : "enten-orbit"}>
            {/* Invisible bounds keep the spin and the dart centred on the orbit */}
            <circle r={ORBIT.r + 48} fill="none" />
            {(["red", "black", "calico"] as const).map((kind, i) => (
              <g key={kind} transform={`rotate(${i * 120 - 30}) translate(${ORBIT.r} 0) rotate(90) scale(1.3)`}>
                <Goldfish kind={kind} still={!!reduce} />
              </g>
            ))}
          </g>
          {!reduce &&
            [[-70, 40], [60, -60], [95, 30], [-40, -85], [20, 75], [-100, -20]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={1.6 + (i % 3)} fill="none" stroke="#cfe6ff" strokeOpacity=".7" strokeWidth=".9" className="enten-bubble" style={{ animationDelay: `${-i * 0.55}s` }} />
            ))}
        </motion.g>
      </g>
    </motion.svg>
  );
}

// Black aura on the left of the blade, as [flame path, opacity], outer and faint to inner and dense. Mirrored for the right.
const FLAMES: [string, number][] = [
  ["M-4 4C-22 -4 -14 -22 -26 -34C-32 -42 -22 -52 -28 -68C-16 -56 -16 -44 -12 -36C-8 -26 -10 -12 -4 -6Z", 0.4],
  ["M-4 2C-16 -6 -8 -18 -17 -30C-21 -38 -13 -47 -16 -62C-8 -50 -9 -40 -7 -32C-4 -24 -7 -12 -4 -4Z", 0.7],
  ["M-4 0C-11 -8 -5 -18 -10 -28C-12 -36 -6 -44 -8 -56C-3 -46 -4 -36 -4 -28C-3 -18 -5 -10 -4 -4Z", 0.95],
];
// Thin wisps that peel off the flames and drift up.
const WISPS = ["M-14 -30C-24 -38 -18 -50 -30 -58", "M-9 -46C-16 -56 -10 -66 -18 -76"];

const CSS = `
.enten-flame{transform-box:fill-box;transform-origin:bottom right;animation:enten-flicker 1.2s ease-in-out infinite alternate}
@keyframes enten-flicker{0%{transform:skewX(-4deg) scale(.94,.9)}50%{transform:skewX(3deg) scale(1.04,1.06)}100%{transform:skewX(-1deg) scale(.98,1.1)}}
.enten-wisp{stroke-dasharray:12 40;animation:enten-wisp 1.6s linear infinite}
@keyframes enten-wisp{from{stroke-dashoffset:12;opacity:.9}to{stroke-dashoffset:-40;opacity:0}}
.enten-orbit{transform-box:fill-box;transform-origin:center;animation:enten-orbit 7s linear infinite}
@keyframes enten-orbit{to{transform:rotate(360deg)}}
.enten-tail{transform-box:fill-box;transform-origin:right center;animation:enten-wag .55s ease-in-out infinite alternate}
@keyframes enten-wag{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}
.enten-bubble{animation:enten-rise 3.2s ease-in infinite}
@keyframes enten-rise{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(-40px);opacity:0}}
.enten-glint{animation:enten-glint .9s ease-out .2s both}
@keyframes enten-glint{from{transform:translateY(60px);opacity:0}30%{opacity:1}to{transform:translateY(-60px);opacity:0}}
`;

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`enten-steel-${id}`} x1="0" x2="1">
        <stop offset="0" stopColor="#8a94a6" />
        <stop offset=".45" stopColor="#f5f8fc" />
        <stop offset="1" stopColor="#a9b2c0" />
      </linearGradient>
      <linearGradient id={`enten-glint-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0" />
        <stop offset=".5" stopColor="#fff" stopOpacity=".95" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`enten-pool-${id}`}>
        <stop offset="0" stopColor="#3b6fb6" stopOpacity=".35" />
        <stop offset=".6" stopColor="#2a4f8a" stopOpacity=".12" />
        <stop offset="1" stopColor="#2a4f8a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`enten-haze-${id}`}>
        <stop offset="0" stopColor="#000" stopOpacity=".75" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`enten-flash-${id}`}>
        <stop offset="0" stopColor="#fff" />
        <stop offset=".4" stopColor="#ffd27a" stopOpacity=".8" />
        <stop offset="1" stopColor="#ff5a3a" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

const FISH = {
  red: { body: "#e3352b", shade: "#a8191b", fin: "#f0623c", belly: "#ffa05e", eye: 2 },
  black: { body: "#17171f", shade: "#000", fin: "#2c3048", belly: "#46507a", eye: 3.2 },
  calico: { body: "#f7f2e9", shade: "#c9bfb0", fin: "#efe4d6", belly: "#fff", eye: 2 },
};
const BODY = "M18 0C18 -7 10 -11 2 -11C-6 -11 -12 -6 -14 0C-12 6 -6 10 2 10C10 10 18 7 18 0Z";

/** A fantail goldfish facing +x, about 60 units long. */
function Goldfish({ kind, still }: { kind: keyof typeof FISH; still: boolean }) {
  const c = FISH[kind];
  const clip = `enten-${kind}-${useId().replace(/:/g, "")}`;
  return (
    <g>
      {/* Flowing double tail: wags from where it meets the body */}
      <g className={still ? "" : "enten-tail"} style={{ animationDelay: kind === "black" ? "-.3s" : kind === "calico" ? "-.15s" : "0s" }}>
        <path d="M-12 0C-20 -6 -30 -17 -44 -13C-36 -8 -31 -4 -29 0C-31 4 -36 9 -44 15C-30 18 -20 7 -12 0Z" fill={c.fin} opacity=".85" />
        <path d="M-12 0C-22 -2 -34 -7 -48 -3C-36 1 -26 4 -12 0Z" fill={c.fin} opacity=".55" />
        <path d="M-14 0C-24 -5 -34 -12 -42 -11M-14 0C-24 5 -34 11 -42 13" stroke={c.shade} strokeOpacity=".5" strokeWidth=".6" fill="none" />
      </g>
      <path d="M-3 -10C1 -19 9 -18 11 -10Z" fill={c.fin} opacity=".9" />
      <path d={BODY} fill={c.body} stroke={kind === "black" ? "#5a6390" : "none"} strokeWidth=".7" />
      <clipPath id={clip}>
        <path d={BODY} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <ellipse cx="3" cy="5" rx="11" ry="4.5" fill={c.belly} opacity=".55" />
        {kind === "calico" && (
          <>
            <circle cx="2" cy="-6" r="6.5" fill="#d8312a" />
            <circle cx="-9" cy="3" r="5" fill="#d8312a" />
            <circle cx="11" cy="4" r="3.6" fill="#16161c" />
            <circle cx="-4" cy="-3" r="2.8" fill="#16161c" />
          </>
        )}
        <path d="M-10 -6Q-12 0 -10 6" stroke={c.shade} strokeOpacity=".6" strokeWidth=".8" fill="none" />
      </g>
      <path d="M9 -7Q6 0 9 7" stroke={c.shade} strokeOpacity=".7" strokeWidth=".9" fill="none" />
      <path d="M6 4C4 10 0 12 -2 11C0 8 2 6 6 4Z" fill={c.fin} opacity=".9" />
      <circle cx="12" cy="-3" r={c.eye} fill={kind === "black" ? "#2c3048" : "#fff"} />
      <circle cx="12.4" cy="-3" r={c.eye * 0.55} fill="#0b0a10" />
    </g>
  );
}
