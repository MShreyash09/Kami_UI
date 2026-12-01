// Footer illustration: snowy ranges, a castle on a cliff, autumn woods, a river under a viaduct.
// Flat poster style. Every colour is a --f-* variable in index.css: a bright autumn day in light mode,
// a moonlit night with lit windows in dark mode.

const f = (v: string) => ({ fill: `var(--f-${v})` });
const stop = (v: string, o = 1) => ({ stopColor: `var(--f-${v})`, stopOpacity: o });

// Deterministic jitter in [0, 1), so the forest looks hand-placed but never changes between renders.
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

/** Two-tier pine silhouettes as one path. */
function pines(trees: [x: number, y: number, h: number][]) {
  return trees
    .map(([x, y, h]) => {
      const w = h * 0.42;
      const p = (a: number, b: number) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`;
      return `M${p(0, -h)}L${p(w * 0.45, -h * 0.5)}L${p(w * 0.22, -h * 0.5)}L${p(w * 0.6, 0)}L${p(-w * 0.6, 0)}L${p(-w * 0.22, -h * 0.5)}L${p(-w * 0.45, -h * 0.5)}Z`;
    })
    .join("");
}

/** A row of trees from x0 to x1 standing on y, with heights between h0 and h1. */
const row = (seed: number, x0: number, x1: number, step: number, y: number, h0: number, h1: number, skip?: [number, number]) =>
  Array.from({ length: Math.floor((x1 - x0) / step) + 1 }, (_, i): [number, number, number] => [
    x0 + i * step + (rnd(seed + i) - 0.5) * step * 0.6,
    y + rnd(seed + i + 50) * 8,
    h0 + rnd(seed + i + 99) * (h1 - h0),
  ]).filter(([x]) => !skip || x < skip[0] || x > skip[1]);

const FAR_FOREST = pines(row(1, 380, 1440, 13, 392, 16, 30));
const MID_PINES = pines([...row(200, 880, 1440, 34, 486, 40, 86), ...row(260, 0, 120, 30, 430, 40, 70)]);
const FRONT_PINES = pines(row(300, -20, 1460, 64, 574, 60, 135, [380, 600]));

// Tree clumps: [x, y, radius, colour].
type Clump = [number, number, number, "y" | "g" | "o"];
const CLUMPS: Clump[] = [
  [30, 420, 42, "g"], [95, 395, 36, "y"], [160, 352, 26, "g"], [345, 350, 26, "y"], [410, 368, 30, "y"],
  [470, 388, 30, "g"], [530, 402, 28, "y"], [595, 414, 26, "y"], [650, 428, 22, "g"], [70, 478, 46, "y"],
  [190, 488, 42, "y"], [300, 478, 36, "g"], [560, 452, 30, "y"], [625, 462, 24, "o"], [380, 440, 34, "y"],
  [760, 440, 24, "g"], [840, 432, 30, "y"], [925, 424, 34, "y"], [1010, 446, 40, "o"], [1090, 420, 40, "y"],
  [1185, 404, 44, "y"], [1285, 392, 46, "y"], [1390, 386, 52, "y"], [1130, 462, 36, "o"], [905, 472, 32, "g"],
  [1240, 452, 34, "o"], [1350, 448, 40, "y"],
];

const STARS = [[70, 30], [190, 80], [330, 22], [470, 60], [600, 18], [720, 90], [860, 40], [960, 110], [1080, 30], [1300, 90], [1400, 40], [540, 120], [1240, 140], [780, 150]];

/** A Japanese castle keep on a stone base, with a smaller turret beside it. */
function Castle() {
  // Center every row within the visible wall, below its roof's eaves.
  const win = (center: number, y: number, n: number, gap: number, height = 7) =>
    Array.from({ length: n }, (_, i) => <rect key={i} x={center - ((n - 1) * gap + 5) / 2 + i * gap} y={y} width="5" height={height} rx=".7" className="fs-window" style={f("win")} />);
  return (
    <g>
      {/* Turret */}
      <path style={f("rock")} d="M146 332L208 332L202 306L152 306Z" />
      <rect x="156" y="288" width="42" height="18" style={f("wall")} />
      <path style={f("roof")} d="M146 292Q154 290 158 282L196 282Q200 290 208 292L200 296L154 296Z" />
      <path style={f("roof")} d="M160 282L168 272L186 272L194 282Z" />
      {win(177, 298, 4, 9, 5)}

      {/* Keep: stone base, then three tiers of white wall under upturned roofs */}
      <path style={f("rock")} d="M186 332L334 332L320 288L200 288Z" />
      <path style={f("rocks")} d="M262 332L334 332L320 288L262 288Z" />
      <path d="M196 302H326M192 317H330" stroke="var(--f-rocks)" strokeWidth="1.5" />
      <rect x="210" y="264" width="100" height="26" style={f("wall")} />
      <path style={f("roof")} d="M188 268Q198 266 204 256L316 256Q322 266 332 268L318 272L202 272Z" />
      <rect x="222" y="232" width="76" height="26" style={f("wall")} />
      <path style={f("roof")} d="M202 236Q212 234 218 224L302 224Q308 234 318 236L304 240L216 240Z" />
      <rect x="234" y="204" width="52" height="22" style={f("wall")} />
      <path style={f("roof")} d="M218 208Q228 206 234 196L246 186L274 186L286 196Q292 206 302 208Z" />
      <path style={f("wall")} d="M252 196L260 188L268 196Z" />
      {win(260, 277, 9, 10)}
      {win(260, 245, 7, 9)}
      {win(260, 213, 4, 10)}
      <g style={f("gold")}>
        <circle cx="246" cy="185" r="2.6" />
        <circle cx="274" cy="185" r="2.6" />
        <rect x="258" y="196" width="4" height="4" />
      </g>
    </g>
  );
}

export function Scenery() {
  return (
    <svg aria-hidden viewBox="0 0 1440 560" preserveAspectRatio="xMinYMax slice" className="block h-[clamp(300px,39vw,560px)] w-full">
      <defs>
        <linearGradient id="f-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--color-ink)" }} />
          <stop offset=".35" style={stop("sky2")} />
          <stop offset=".7" style={stop("sky3")} />
        </linearGradient>
        <linearGradient id="f-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop("mist", 0)} />
          <stop offset="1" style={stop("mist", 0.85)} />
        </linearGradient>
        <radialGradient id="f-glow">
          <stop offset="0" style={stop("glow", 0.6)} />
          <stop offset="1" style={stop("glow", 0)} />
        </radialGradient>
      </defs>

      <rect width="1440" height="560" fill="url(#f-sky)" />

      {/* Night sky */}
      <g className="fs-night">
        {STARS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 ? 1.2 : 1.9} fill="#fff" className="fs-twinkle" style={{ animationDelay: `${-i * 0.7}s` }} />
        ))}
      </g>

      {[[110, 1], [60, 0.7], [150, 0.5]].map(([y, s], i) => (
        <g key={i} className="fs-cloud" style={{ ...f("cloud"), animationDelay: `${-i * 55}s` }}>
          <g transform={`translate(0 ${y}) scale(${s})`}>
            <ellipse rx="110" ry="10" />
            <ellipse cx="-20" cy="-8" rx="50" ry="12" />
          </g>
        </g>
      ))}

      {/* Sun by day, moon by night, set in the valley between the peaks so the range cuts off its lower edge */}
      <circle cx="875" cy="222" r="150" fill="url(#f-glow)" />
      <circle cx="875" cy="222" r="44" style={f("orb")} />

      {/* Far snowy range: lit faces, shadowed faces, snow streaks */}
      <path style={f("m1")} d="M0 340V120L90 70L150 36L230 95L330 170L420 215L520 190L600 156L650 172L720 215L800 250L860 240L920 255L1000 220L1080 176L1150 146L1220 164L1300 176L1380 150L1440 166V340Z" />
      <g style={f("m1s")}>
        <path d="M150 36L230 95L330 170L420 215L300 340L210 340L190 150Z" />
        <path d="M600 156L650 172L720 215L800 250L760 340L650 340L622 230Z" />
        <path d="M1150 146L1220 164L1300 176L1262 340L1186 340L1172 240Z" />
        <path d="M1380 150L1440 166V340L1400 340L1392 230Z" />
      </g>
      <g style={f("snow")}>
        <path d="M150 36L90 70L52 104L96 96L74 136L128 110L116 156L160 106L176 138L188 80Z" />
        <path d="M600 156L566 180L548 204L584 192L572 224L606 196L614 228L626 186L650 172Z" />
        <path d="M1150 146L1108 170L1090 194L1124 182L1118 210L1146 186L1160 214L1170 170Z" />
        <path d="M1380 150L1352 172L1344 190L1370 180L1376 200L1390 174Z" />
      </g>
      <g style={f("snow2")}>
        <path d="M150 36L230 95L214 102L246 136L204 118L222 160L188 104Z" />
        <path d="M650 172L720 215L700 214L724 246L690 226L672 196Z" />
        <path d="M1220 164L1300 176L1282 186L1300 210L1262 194L1236 182Z" />
      </g>
      <rect y="230" width="1440" height="112" fill="url(#f-mist)" />

      {/* Mid ranges */}
      <path style={f("m2")} d="M0 390V210L60 168L140 150L200 190L280 232L360 262L440 292L520 302L600 272L680 282L760 302L860 292L960 252L1040 242L1120 262L1200 232L1280 220L1360 240L1440 226V390Z" />
      <g style={f("m2s")}>
        <path d="M140 150L200 190L280 232L360 262L300 390L180 390Z" />
        <path d="M1040 242L1120 262L1060 390L1000 390Z" />
        <path d="M1280 220L1360 240L1440 226V390L1300 390Z" />
      </g>
      <path style={f("m3")} d="M0 430V302L120 292L260 322L420 334L560 346L700 332L820 322L940 302L1060 296L1200 286L1320 300L1440 290V430Z" />
      <path style={f("forest")} d={FAR_FOREST} />
      <rect x="380" y="388" width="1060" height="60" style={f("forest")} />

      {/* Continuous banks widen toward the foreground; bridge and foliage sit above the water. */}
      <path style={f("river")} d="M718 442C700 458 610 464 500 498C430 522 380 544 354 560H504C550 520 660 494 748 470C786 454 752 436 738 420Z" />
      <g fill="none" stroke="var(--f-riverl)" strokeWidth="2" strokeLinecap="round" className="fs-flow" opacity=".75">
        <path d="M728 438C720 457 610 479 532 508C480 528 445 546 430 560" />
        <path d="M740 452C708 470 622 490 570 512C520 533 484 551 474 560" style={{ animationDelay: "-2s" }} />
        <path d="M682 457C622 475 550 493 490 518C444 536 414 550 398 560" style={{ animationDelay: "-4s" }} />
      </g>

      {/* Viaduct over the river */}
      <g>
        <rect x="636" y="376" width="196" height="66" style={f("bridge")} />
        <rect x="672" y="364" width="18" height="78" style={f("bridge")} />
        <rect x="770" y="364" width="18" height="78" style={f("bridge")} />
        <rect x="632" y="372" width="204" height="6" style={f("bridges")} />
        <path style={f("bridges")} d={[644, 674, 704, 734, 764, 794].map((x) => `M${x} 442V404A9 9 0 0 1 ${x + 18} 404V442Z`).join("")} />
      </g>

      {/* Left hill with the castle cliff */}
      <path style={f("hill")} d="M0 560V330Q80 300 150 330L440 360Q600 390 718 442C700 458 610 464 500 498C430 522 380 544 354 560Z" />
      <path style={f("rock")} d="M112 470L128 332L410 332L446 404L404 476Z" />
      <path style={f("rocks")} d="M300 332L410 332L446 404L404 476L330 476L356 404Z" />
      <path style={f("rocks")} opacity=".6" d="M128 332L150 332L170 400L150 470L112 470Z" />
      <path d="M180 360L198 420M240 352L232 404L248 446M380 360L398 420" stroke="var(--f-rocks)" strokeWidth="3" strokeLinecap="round" fill="none" />
      <Castle />

      {/* Right bank */}
      <path style={f("hill2")} d="M504 560C550 520 660 494 748 470C786 454 752 436 738 420Q1000 390 1440 372V560Z" />

      {CLUMPS.map(([x, y, r, c], i) => (
        <g key={i}>
          <circle cx={x - r * 0.55} cy={y + r * 0.1} r={r * 0.72} style={f(c)} />
          <circle cx={x + r * 0.5} cy={y} r={r * 0.78} style={f(c)} />
          <circle cx={x} cy={y - r * 0.35} r={r * 0.85} style={f(c)} />
          <circle cx={x - r * 0.25} cy={y - r * 0.55} r={r * 0.4} style={f(`${c}l`)} />
        </g>
      ))}

      <path style={f("pine2")} d={MID_PINES} />
      <path style={f("pine")} d={FRONT_PINES} />
    </svg>
  );
}
