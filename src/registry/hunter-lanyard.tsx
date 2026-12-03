"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";

export interface HunterLanyardProps {
  /** Shown large on the front and back, plus a line of Hunter-style script. */
  name: string;
  /** Your role, such as "Frontend Hunter". */
  title?: string;
  /** License number. */
  license?: string;
  /** Photo shown in the card window (front) and on the back. */
  photo?: string;
  /** Text woven into the strap. */
  strapText?: string;
  /** Strap colour. */
  strapColor?: string;
  /** Diamond and number colour. */
  accent?: string;
  /** Card width in px. */
  width?: number;
  /** Strap length in px. */
  length?: number;
  /** Height of the area the card swings in, in px. Defaults to enough room for the card and its bounce. */
  height?: number | string;
  className?: string;
}

// Physics, in px and seconds. The strap is a stretchy rope: it pulls but never pushes.
const G = 2000; // gravity
const K = 110; // strap stiffness
const DAMP = 1.1; // air drag
const CLIP = 26; // height of the metal clip above the card

/** A Hunter License on a lanyard. Drag it, throw it, let it swing, and click to flip it over. */
export function HunterLanyard({
  name,
  title = "Hunter",
  license = "No. 287",
  photo,
  strapText = "HUNTER ✦ LICENSE ✦ ",
  strapColor = "#b3202a",
  accent = "#d62828",
  width = 240,
  length = 200,
  height,
  className = "",
}: HunterLanyardProps) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const H = (width * 340) / 240;
  const boxHeight = height ?? Math.round(length + G / K + CLIP + H + 60);
  const box = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(length);
  const whip = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const tiltX = useMotionValue(0);
  const rotate = useMotionValue(0);
  // Hover tilt: the card leans toward the pointer, on top of the swing tilt.
  const hoverX = useSpring(0, { stiffness: 220, damping: 18 });
  const hoverY = useSpring(0, { stiffness: 220, damping: 18 });
  const rotX = useTransform(() => tiltX.get() + hoverX.get());
  const rotY = useTransform(() => tiltY.get() + hoverY.get());
  const shine = useTransform(rotY, (t) => `${50 - t * 2}% 0`);
  // A soft glare that follows the pointer.
  const glare = useTransform(
    () => `radial-gradient(circle at ${50 + hoverY.get() * 2.5}% ${50 - hoverX.get() * 2.5}%, rgb(255 255 255 / .38), transparent 55%)`,
  );
  const strap = useTransform(() => strapPath(x.get(), y.get(), whip.get(), length));

  const [flipped, setFlipped] = useState(false);
  const sim = useRef({ x: 0, y: length, vx: 0, vy: 0, drag: false, tx: 0, ty: 0, ox: 0, oy: 0 });
  const raf = useRef(0);
  const last = useRef(0);
  const press = useRef({ t: 0, px: 0, py: 0, moved: false });

  const tick = (now: number) => {
    const s = sim.current;
    const dt = Math.min((now - last.current) / 1000, 1 / 30);
    last.current = now;
    if (dt <= 0) {
      raf.current = requestAnimationFrame(tick);
      return;
    }

    if (s.drag) {
      // Follow the pointer; keep a smoothed velocity so a release becomes a throw.
      s.vx += ((s.tx - s.x) / dt - s.vx) * 0.5;
      s.vy += ((s.ty - s.y) / dt - s.vy) * 0.5;
      s.x = s.tx;
      s.y = s.ty;
    } else {
      const steps = 4;
      const h = dt / steps;
      const damp = Math.exp(-(reduce ? DAMP * 4 : DAMP) * h);
      for (let i = 0; i < steps; i++) {
        let ax = 0;
        let ay = G;
        const d = Math.hypot(s.x, s.y);
        if (d > length) {
          const f = K * (d - length);
          ax -= (f * s.x) / d;
          ay -= (f * s.y) / d;
        }
        s.vx = (s.vx + ax * h) * damp;
        s.vy = (s.vy + ay * h) * damp;
        s.x += s.vx * h;
        s.y += s.vy * h;
      }
    }

    const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    x.set(s.x);
    y.set(s.y);
    whip.set(s.vx);
    // The card lines up with the strap, lags a little behind its swing, and turns in 3D with its speed.
    rotate.set((-Math.atan2(s.x, s.y) * 180) / Math.PI + clamp(-s.vx * 0.012, 12));
    tiltY.set(clamp(s.vx * 0.035, 40));
    tiltX.set(clamp(-s.vy * 0.02, 25));

    const resting = !s.drag && Math.abs(s.vx) + Math.abs(s.vy) < 1.5 && Math.abs(s.x) < 0.5;
    raf.current = resting ? 0 : requestAnimationFrame(tick);
  };

  const wake = () => {
    if (raf.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    // Swing in on mount.
    if (!reduce) Object.assign(sim.current, { x: length * 0.55, y: length * 0.3, vx: 0, vy: 0 });
    wake();
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Pointer position relative to the strap's anchor (top centre of the box). */
  const local = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return { px: e.clientX - (r.left + r.width / 2), py: e.clientY - r.top };
  };

  const onDown = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const { px, py } = local(e);
    const s = sim.current;
    Object.assign(s, { drag: true, ox: px - s.x, oy: py - s.y, tx: s.x, ty: s.y });
    press.current = { t: performance.now(), px, py, moved: false };
    wake();
  };
  const onMove = (e: PointerEvent) => {
    const s = sim.current;
    if (!s.drag) {
      if (reduce || e.pointerType !== "mouse") return;
      const r = e.currentTarget.getBoundingClientRect();
      hoverY.set(((e.clientX - r.left) / r.width - 0.5) * 30);
      hoverX.set(-((e.clientY - r.top) / r.height - 0.5) * 24);
      return;
    }
    const { px, py } = local(e);
    s.tx = px - s.ox;
    s.ty = py - s.oy;
    if (Math.hypot(px - press.current.px, py - press.current.py) > 6) press.current.moved = true;
  };
  const onUp = () => {
    const s = sim.current;
    if (!s.drag) return;
    s.drag = false;
    // Cap the throw so the card can't be flung far out of view.
    s.vx = Math.max(-2200, Math.min(2200, s.vx));
    s.vy = Math.max(-2200, Math.min(2200, s.vy));
    // A quick tap without dragging flips the card.
    if (!press.current.moved && performance.now() - press.current.t < 300) setFlipped((f) => !f);
    wake();
  };
  const onKey = (e: KeyboardEvent) => {
    const s = sim.current;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setFlipped((f) => !f);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      s.vx += e.key === "ArrowLeft" ? -700 : 700;
      wake();
    }
  };

  return (
    <div ref={box} className={`relative w-full overflow-hidden ${className}`} style={{ height: boxHeight }}>
      {/* Strap, hanging from above the box */}
      <svg aria-hidden className="pointer-events-none absolute left-1/2 top-0 w-px h-px overflow-visible">
        {/* Woven ribbon: coloured band, darker hems, stitched edges, light weave */}
        <motion.path id={`strap-${uid}`} d={strap} fill="none" stroke={strapColor} strokeWidth="22" />
        <motion.path d={strap} fill="none" stroke="rgb(0 0 0 / .3)" strokeWidth="22" />
        <motion.path d={strap} fill="none" stroke={strapColor} strokeWidth="18" />
        <motion.path d={strap} fill="none" stroke="rgb(255 255 255 / .55)" strokeWidth="16" strokeDasharray="3 3" />
        <motion.path d={strap} fill="none" stroke={strapColor} strokeWidth="15" />
        <motion.path d={strap} fill="none" stroke="rgb(255 255 255 / .1)" strokeWidth="15" strokeDasharray="1 2" />
        <motion.path d={strap} fill="none" stroke="rgb(255 255 255 / .12)" strokeWidth="5" />
        <text fill="#fff" fontSize="8" fontWeight="800" letterSpacing="2" dominantBaseline="central">
          <textPath href={`#strap-${uid}`} startOffset="8">
            {strapText.repeat(12)}
          </textPath>
        </text>
      </svg>

      <motion.div
        role="button"
        tabIndex={0}
        aria-label={`Hunter License: ${name}, ${title}, ${license}. ${flipped ? "Showing the back." : "Showing the front."} Press Enter to flip, arrow keys to swing.`}
        className="group absolute left-1/2 top-0 cursor-grab touch-none select-none outline-none active:cursor-grabbing"
        style={{ x, y, rotate, width, marginLeft: -width / 2, transformOrigin: "50% 0" }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={() => {
          hoverX.set(0);
          hoverY.set(0);
        }}
        whileTap={reduce ? undefined : { scale: 0.97 }}
        onKeyDown={onKey}
      >
        <Clip uid={uid} />
        <motion.div style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 900, transformStyle: "preserve-3d", transformOrigin: "50% 0" }}>
          <motion.div
            className="relative rounded-[18px] group-focus-visible:ring-2 group-focus-visible:ring-sky-400"
            style={{ width, height: H, transformStyle: "preserve-3d", filter: "drop-shadow(0 18px 24px rgb(0 0 0 / .45))" }}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 22 }}
          >
            <Face shine={shine} glare={glare}>
              <Front name={name} title={title} license={license} photo={photo} accent={accent} uid={`${uid}-front`} />
            </Face>
            <Face shine={shine} glare={glare} back>
              <Back name={name} title={title} license={license} photo={photo} accent={accent} uid={`${uid}-back`} />
            </Face>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/** Where the strap goes: from above the box to the clip, bowing with the swing, sagging when slack. */
function strapPath(x: number, y: number, whip: number, length: number) {
  const top = -40;
  const dx = x;
  const dy = y - top;
  const dist = Math.hypot(dx, dy) || 1;
  const [px, py] = [-dy / dist, dx / dist];
  const slack = Math.max(0, length - Math.hypot(x, y)) * 0.6 * (x >= 0 ? 1 : -1);
  const bow = Math.max(-60, Math.min(60, -whip * 0.04)) + slack;
  const mx = dx / 2 + px * bow;
  const my = top + dy / 2 + py * bow;
  return `M0 ${top}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
}

/** The metal clip joining strap and card. */
function Clip({ uid }: { uid: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 26" className="mx-auto block overflow-visible" style={{ width: 40, height: CLIP }}>
      <defs>
        <linearGradient id={`hl-clip-${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#8d96a0" />
          <stop offset=".5" stopColor="#f3f5f7" />
          <stop offset="1" stopColor="#7b848e" />
        </linearGradient>
      </defs>
      <rect x="9" y="0" width="22" height="14" rx="3" fill={`url(#hl-clip-${uid})`} stroke="#5b636c" strokeWidth=".8" />
      <rect x="15" y="12" width="10" height="14" rx="2" fill={`url(#hl-clip-${uid})`} stroke="#5b636c" strokeWidth=".8" />
    </svg>
  );
}

function Face({ children, back, shine, glare }: { children: ReactNode; back?: boolean; shine: MotionValue<string>; glare: MotionValue<string> }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[18px]" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: back ? "rotateY(180deg)" : undefined }}>
      {children}
      {/* Holographic sheen that slides as the card turns */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 mix-blend-screen"
        style={{
          backgroundImage: "linear-gradient(115deg, transparent 30%, rgb(255 255 255 / .5) 45%, rgb(170 215 255 / .35) 52%, transparent 65%)",
          backgroundSize: "250% 100%",
          backgroundPosition: shine,
        }}
      />
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 mix-blend-overlay" style={{ backgroundImage: glare }} />
    </div>
  );
}

function Metal({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`metal-${uid}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f6f8fa" />
        <stop offset=".3" stopColor="#a3acb6" />
        <stop offset=".55" stopColor="#eef1f4" />
        <stop offset=".8" stopColor="#87909b" />
        <stop offset="1" stopColor="#dde2e7" />
      </linearGradient>
    </defs>
  );
}

function Frame({ uid }: { uid: string }) {
  return (
    <>
      <rect width="240" height="340" rx="18" fill={`url(#metal-${uid})`} />
      <rect x="5" y="5" width="230" height="330" rx="14" fill="none" stroke="#fff" strokeOpacity=".5" />
    </>
  );
}

/** An original emblem: a four-point star around a red diamond, inside a ring. */
function Emblem({ accent, ink = "#0d0d10" }: { accent: string; ink?: string }) {
  return (
    <g>
      <circle r="54" fill="none" stroke={ink} strokeWidth="3" />
      <circle r="47" fill="none" stroke={ink} strokeWidth="1" />
      <path d="M0 -44 L11 -11 L44 0 L11 11 L0 44 L-11 11 L-44 0 L-11 -11 Z" fill={ink} />
      <path d="M0 -15 L10 0 L0 15 L-10 0 Z" fill={accent} />
    </g>
  );
}

function Front({ name, title, license, photo, accent, uid }: { name: string; title: string; license: string; photo?: string; accent: string; uid: string }) {
  // Shrink long names so they always fit the strip.
  const nameSize = Math.min(22, 330 / Math.max(name.length, 1));
  return (
    <svg viewBox="0 0 240 340" className="size-full" aria-hidden>
      <Metal uid={uid} />
      <defs>
        <pattern id={`hatch-${uid}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="5" height="5" fill="#d9dde1" />
          <rect width="2" height="5" fill="#8f98a2" />
        </pattern>
        <linearGradient id={`blue-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3f1fd" />
          <stop offset="1" stopColor="#9cc9ef" />
        </linearGradient>
        <clipPath id={`window-${uid}`}>
          <rect x="30" y="24" width="180" height="128" rx="4" />
        </clipPath>
      </defs>
      <Frame uid={uid} />

      {/* Window: your photo, or the emblem */}
      <rect x="16" y="16" width="208" height="144" rx="8" fill="#0d0d10" />
      <rect x="30" y="24" width="180" height="128" rx="4" fill="#f5f5f2" />
      {photo ? (
        <image href={photo} x="30" y="24" width="180" height="128" preserveAspectRatio="xMidYMid slice" clipPath={`url(#window-${uid})`} />
      ) : (
        <g transform="translate(120 88) scale(.95)">
          <Emblem accent={accent} />
        </g>
      )}

      <rect x="16" y="166" width="208" height="10" rx="2" fill={`url(#hatch-${uid})`} />

      {/* Name */}
      <rect x="16" y="182" width="208" height="40" rx="4" fill="#fbfbf8" />
      <text x="120" y="202" textAnchor="middle" dominantBaseline="central" fontSize={nameSize} fontWeight="800" fill="#111">
        {name}
      </text>

      {/* Info panel */}
      <rect x="16" y="228" width="208" height="98" rx="6" fill={`url(#blue-${uid})`} />
      <text x="26" y="248" fontSize="13" fontWeight="700" fill="#1d3557">
        {title}
      </text>
      <text x="26" y="266" fontSize="7.5" fontWeight="700" letterSpacing="2" fill="#2b4a6e" opacity=".8">
        HUNTER LICENSE
      </text>
      <text x="26" y="288" fontSize="17" fontWeight="800" fontFamily="ui-monospace, monospace" fill={accent}>
        {license}
      </text>
      <Script text={name} x={26} y={302} size={14} width={188} color="#2b4a6e" align="left" />
    </svg>
  );
}

function Back({ name, title, license, photo, accent, uid }: { name: string; title: string; license: string; photo?: string; accent: string; uid: string }) {
  return (
    <svg viewBox="0 0 240 340" className="size-full" aria-hidden>
      <Metal uid={uid} />
      <defs>
        <clipPath id={`photo-${uid}`}>
          <circle cx="120" cy="138" r="46" />
        </clipPath>
      </defs>
      <Frame uid={uid} />
      <rect x="16" y="16" width="208" height="308" rx="10" fill="#f5f5f2" />
      <rect x="16" y="38" width="208" height="30" fill="#9cc9ef" />

      {photo ? (
        <>
          <image href={photo} x="74" y="92" width="92" height="92" preserveAspectRatio="xMidYMid slice" clipPath={`url(#photo-${uid})`} />
          <circle cx="120" cy="138" r="46" fill="none" stroke={`url(#metal-${uid})`} strokeWidth="3" />
        </>
      ) : (
        <g transform="translate(120 138) scale(.8)">
          <Emblem accent={accent} />
        </g>
      )}

      <text x="120" y="214" textAnchor="middle" fontSize="18" fontWeight="800" fill="#111">
        {name}
      </text>
      <text x="120" y="234" textAnchor="middle" fontSize="11" fill="#2b4a6e">
        {title}
      </text>
      <text x="120" y="260" textAnchor="middle" fontSize="11" fontFamily="ui-monospace, monospace" fill={accent} letterSpacing="2">
        {license}
      </text>
      <line x1="44" y1="292" x2="196" y2="292" stroke="#c4cad1" />
      <Script text={name} x={44} y={276} size={12} width={152} color="#2b4a6e" />
    </svg>
  );
}

/* ───────────── Hunter-style script ─────────────
   An original cipher alphabet: each character becomes 2–3 strokes picked deterministically
   from a small set, so the same letter always looks the same. Drawn in a 0..1 box. */
const STROKES = [
  "M.12 .1H.88",
  "M.5 .05V.95",
  "M.12 .5H.88",
  "M.85 .1Q.85 .7 .15 .95",
  "M.15 .15L.85 .85",
  "M.12 .9H.88",
  "M.2 .1V.7",
  "M.55 .55L.85 .9",
  "M.15 .42Q.5 .3 .85 .46",
];

function glyph(ch: string) {
  const h = Math.imul((ch.codePointAt(0) ?? 0) + 7, 2654435761) >>> 0;
  const picks: number[] = [];
  for (let i = 0; i < STROKES.length && picks.length < 3; i++) if (h & (1 << i)) picks.push(i);
  for (let j = 0; picks.length < 2; j++) {
    const k = (h >>> (12 + j * 4)) % STROKES.length;
    if (!picks.includes(k)) picks.push(k);
  }
  return picks.map((i) => STROKES[i]).join(" ");
}

function Script({
  text,
  x,
  y,
  size,
  width,
  color,
  align = "center",
}: {
  text: string;
  x: number;
  y: number;
  size: number;
  width: number;
  color: string;
  align?: "center" | "left";
}) {
  const chars = Array.from(text.toUpperCase());
  const adv = (c: string) => (c === " " ? 0.55 : 0.95) * size;
  const total = chars.reduce((t, c) => t + adv(c), 0);
  const k = total > width ? width / total : 1; // shrink long names to fit
  const startX = align === "center" ? x + (width - total * k) / 2 : x;
  let cx = 0;
  return (
    <g transform={`translate(${startX} ${y}) scale(${k})`} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      {chars.map((c, i) => {
        const at = cx;
        cx += adv(c);
        return c === " " ? null : (
          <path key={i} d={glyph(c)} transform={`translate(${at} 0) scale(${size * 0.8} ${size})`} strokeWidth={0.13} />
        );
      })}
    </g>
  );
}
