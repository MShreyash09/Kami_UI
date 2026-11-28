"use client";

import { useId, useState, type CSSProperties } from "react";

// Mora → [kanji, katakana, meaning]. Ateji: kanji picked for sound, then for a good meaning.
const MORA: Record<string, [string, string, string]> = {
  a: ["愛", "ア", "love"], i: ["意", "イ", "will"], u: ["宇", "ウ", "cosmos"], e: ["恵", "エ", "blessing"], o: ["桜", "オ", "cherry blossom"],
  ka: ["華", "カ", "splendour"], ki: ["輝", "キ", "radiance"], ku: ["空", "ク", "sky"], ke: ["気", "ケ", "spirit"], ko: ["虎", "コ", "tiger"],
  sa: ["咲", "サ", "bloom"], shi: ["士", "シ", "warrior"], su: ["澄", "ス", "clarity"], se: ["星", "セ", "star"], so: ["蒼", "ソ", "blue"],
  ta: ["太", "タ", "great"], chi: ["智", "チ", "wisdom"], tsu: ["月", "ツ", "moon"], te: ["天", "テ", "heaven"], to: ["斗", "ト", "dipper"],
  na: ["凪", "ナ", "calm"], ni: ["仁", "ニ", "kindness"], nu: ["怒", "ヌ", "fury"], ne: ["音", "ネ", "sound"], no: ["野", "ノ", "field"],
  ha: ["葉", "ハ", "leaf"], hi: ["陽", "ヒ", "sun"], fu: ["風", "フ", "wind"], he: ["平", "ヘ", "peace"], ho: ["炎", "ホ", "flame"],
  ma: ["真", "マ", "truth"], mi: ["美", "ミ", "beauty"], mu: ["夢", "ム", "dream"], me: ["芽", "メ", "sprout"], mo: ["森", "モ", "forest"],
  ya: ["夜", "ヤ", "night"], yu: ["優", "ユ", "gentleness"], yo: ["世", "ヨ", "world"],
  ra: ["雷", "ラ", "thunder"], ri: ["凛", "リ", "dignity"], ru: ["流", "ル", "flow"], re: ["麗", "レ", "grace"], ro: ["狼", "ロ", "wolf"],
  wa: ["和", "ワ", "harmony"], wo: ["雄", "ヲ", "hero"], n: ["運", "ン", "fate"],
  ga: ["牙", "ガ", "fang"], gi: ["義", "ギ", "justice"], gu: ["宮", "グ", "palace"], ge: ["幻", "ゲ", "illusion"], go: ["剛", "ゴ", "strength"],
  za: ["座", "ザ", "throne"], ji: ["時", "ジ", "time"], zu: ["瑞", "ズ", "omen"], ze: ["禅", "ゼ", "zen"], zo: ["蔵", "ゾ", "treasury"],
  da: ["大", "ダ", "vast"], de: ["伝", "デ", "legend"], do: ["道", "ド", "path"],
  ba: ["刃", "バ", "blade"], bi: ["尾", "ビ", "tail"], bu: ["武", "ブ", "martial"], be: ["紅", "ベ", "crimson"], bo: ["望", "ボ", "hope"],
  pa: ["覇", "パ", "supremacy"], pi: ["飛", "ピ", "flight"], pu: ["楓", "プ", "maple"], pe: ["兵", "ペ", "soldier"], po: ["宝", "ポ", "treasure"],
  kya: ["伽", "キャ", "tale"], kyu: ["弓", "キュ", "bow"], kyo: ["響", "キョ", "echo"],
  sha: ["紗", "シャ", "silk"], shu: ["朱", "シュ", "vermilion"], sho: ["翔", "ショ", "soar"],
  cha: ["茶", "チャ", "tea"], chu: ["宙", "チュ", "space"], cho: ["蝶", "チョ", "butterfly"],
  ja: ["蛇", "ジャ", "serpent"], ju: ["樹", "ジュ", "tree"], jo: ["城", "ジョ", "castle"],
  ryu: ["龍", "リュ", "dragon"], ryo: ["涼", "リョ", "cool breeze"], gyo: ["暁", "ギョ", "dawn"], bya: ["白", "ビャ", "white"],
};
// Sounds Japanese spells differently.
const ALIAS: Record<string, string> = {
  si: "shi", ti: "chi", tu: "tsu", hu: "fu", zi: "ji", di: "ji", du: "zu", je: "ji", wi: "i", we: "e", wu: "u", ye: "e", yi: "i",
  sya: "sha", syu: "shu", syo: "sho", tya: "cha", jya: "ja",
};
const VOWEL = /[aeiou]/;

export interface KanjiChar {
  kanji: string;
  kana: string;
  meaning: string;
  romaji: string;
}

/** Turns a Latin-letter name into ateji: one kanji per Japanese syllable, chosen for sound. */
export function toKanji(name: string): KanjiChar[] {
  // English spelling → rough Japanese phonetics.
  const s = name
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .replace(/ph/g, "f").replace(/ck/g, "k").replace(/th/g, "s").replace(/wh/g, "w")
    .replace(/c(?=[eiy])/g, "s").replace(/c/g, "k").replace(/q/g, "k").replace(/x/g, "ks")
    .replace(/l/g, "r").replace(/v/g, "b")
    .replace(/f(?=[aeio])/g, "h")
    .replace(/y(?![aeiou])/g, "i")
    .replace(/([^aeioun])\1/g, "$1");

  const out: KanjiChar[] = [];
  let i = 0;
  while (i < s.length) {
    let hit = "";
    for (const len of [3, 2, 1]) {
      const chunk = s.slice(i, i + len);
      const key = ALIAS[chunk] ?? chunk;
      if (MORA[key] && (key !== "n" || !VOWEL.test(s[i + 1] ?? ""))) {
        hit = chunk;
        push(key, chunk);
        break;
      }
    }
    if (hit) {
      i += hit.length;
      continue;
    }
    // A lone consonant gets a helper vowel, as in katakana loanwords: "sh" → shu, "t" → to.
    const dig = ["sh", "ch", "ts"].find((d) => s.startsWith(d, i));
    const c = dig ?? s[i];
    const key = dig ? (dig === "ts" ? "tsu" : dig + "u") : c === "t" || c === "d" ? c + "o" : ALIAS[c + "u"] ?? c + "u";
    if (MORA[key]) push(key, c);
    i += c.length;
  }
  return out;

  function push(key: string, romaji: string) {
    const [kanji, kana, meaning] = MORA[key];
    out.push({ kanji, kana, meaning, romaji });
  }
}

export interface KanjiStyle {
  color: string;
  stroke: string;
  strokeWidth: number;
  shadow: string;
  shadowX: number;
  shadowY: number;
  blur: number;
  /** Stacked shadow layers for a 3D block look. */
  depth: number;
  size: number;
  font: "mincho" | "gothic";
  vertical: boolean;
}

const DEFAULT_STYLE: KanjiStyle = {
  color: "#f4eee4",
  stroke: "#d62828",
  strokeWidth: 0,
  shadow: "#d62828",
  shadowX: 4,
  shadowY: 4,
  blur: 0,
  depth: 6,
  size: 96,
  font: "mincho",
  vertical: false,
};

const FONTS = { mincho: '"Shippori Mincho", "Noto Serif JP", serif', gothic: '"Noto Sans JP", "Hiragino Sans", sans-serif' };

function textStyle(s: KanjiStyle): CSSProperties {
  const n = Math.max(1, s.depth);
  const layers = Array.from({ length: n }, (_, k) => {
    const f = (k + 1) / n;
    return `${(s.shadowX * f).toFixed(1)}px ${(s.shadowY * f).toFixed(1)}px ${s.blur}px ${s.shadow}`;
  });
  return {
    color: s.color,
    fontFamily: FONTS[s.font],
    fontSize: s.size,
    fontWeight: 800,
    lineHeight: 1.1,
    textShadow: layers.join(", "),
    WebkitTextStroke: s.strokeWidth ? `${s.strokeWidth}px ${s.stroke}` : undefined,
    paintOrder: "stroke fill",
    writingMode: s.vertical ? "vertical-rl" : "horizontal-tb",
  };
}

export interface NameKanjiProps {
  /** Starting name. */
  defaultName?: string;
  /** Starting look; anything left out uses the defaults. */
  defaultStyle?: Partial<KanjiStyle>;
  /** Hide the customisation panel and show only the name field and result. */
  hideControls?: boolean;
  /** Called whenever the name or style changes. */
  onChange?: (result: { name: string; chars: KanjiChar[]; style: KanjiStyle }) => void;
  className?: string;
}

/** Type a name, get it written in kanji (ateji), then style the ink with colour, outline and shadows. */
export function NameKanji({ defaultName = "Shreyash", defaultStyle, hideControls, onChange, className = "" }: NameKanjiProps) {
  const [name, setName] = useState(defaultName);
  const [style, setStyle] = useState<KanjiStyle>({ ...DEFAULT_STYLE, ...defaultStyle });
  const id = useId();
  const chars = toKanji(name);

  const set = <K extends keyof KanjiStyle>(k: K, v: KanjiStyle[K]) => {
    const next = { ...style, [k]: v };
    setStyle(next);
    onChange?.({ name, chars, style: next });
  };

  const color = (k: "color" | "stroke" | "shadow", label: string) => (
    <label className="flex items-center justify-between gap-3">
      <span>{label}</span>
      <input type="color" value={style[k]} onChange={(e) => set(k, e.target.value)} className="h-7 w-10 cursor-pointer rounded border-0 bg-transparent" />
    </label>
  );
  const range = (k: "strokeWidth" | "shadowX" | "shadowY" | "blur" | "depth" | "size", label: string, min: number, max: number) => (
    <label className="flex flex-col gap-1">
      <span className="flex justify-between">
        {label}
        <span className="font-mono opacity-60">{style[k]}</span>
      </span>
      <input type="range" min={min} max={max} value={style[k]} onChange={(e) => set(k, +e.target.value)} className="accent-current" />
    </label>
  );

  return (
    <div className={`flex w-full flex-col gap-6 ${className}`}>
      <label htmlFor={id} className="sr-only">
        Your name
      </label>
      <input
        id={id}
        value={name}
        aria-describedby={`${id}-note`}
        maxLength={24}
        placeholder="Type your name"
        onChange={(e) => {
          setName(e.target.value);
          onChange?.({ name: e.target.value, chars: toKanji(e.target.value), style });
        }}
        className="w-full rounded-xl border border-current/20 bg-transparent px-4 py-3 text-center text-lg outline-none focus:border-current/60"
      />
      <p id={`${id}-note`} className="-mt-4 text-center text-sm leading-relaxed opacity-80">
        Creative kanji based on approximate sounds. A reading can have several spellings, and this result may differ from an established name or word.
      </p>

      <figure className="flex min-h-48 flex-col items-center justify-center gap-4 overflow-x-auto py-4">
        <div lang="ja" aria-label={chars.map((c) => c.kanji).join("")} style={textStyle(style)} className="whitespace-nowrap">
          {chars.map((c) => c.kanji).join("") || "名"}
        </div>
        {chars.length > 0 && (
          <figcaption className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs opacity-70">
            <span lang="ja" className="w-full text-center text-sm">
              {chars.map((c) => c.kana).join("")}
            </span>
            {chars.map((c, i) => (
              <span key={i}>
                <b lang="ja">{c.kanji}</b> {c.meaning}
              </span>
            ))}
          </figcaption>
        )}
      </figure>

      {!hideControls && (
        <div className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
          {color("color", "Ink")}
          {color("stroke", "Outline")}
          {color("shadow", "Shadow")}
          <div className="flex items-center justify-between gap-3">
            <span>Font</span>
            <div className="flex gap-1">
              {(["mincho", "gothic"] as const).map((f) => (
                <button key={f} type="button" aria-pressed={style.font === f} onClick={() => set("font", f)}
                  className={`rounded-md border border-current/20 px-2 py-0.5 capitalize ${style.font === f ? "bg-current/15" : "opacity-60"}`}>
                  {f}
                </button>
              ))}
              <button type="button" aria-pressed={style.vertical} onClick={() => set("vertical", !style.vertical)}
                className={`rounded-md border border-current/20 px-2 py-0.5 ${style.vertical ? "bg-current/15" : "opacity-60"}`}>
                Vertical
              </button>
            </div>
          </div>
          {range("size", "Size", 32, 160)}
          {range("strokeWidth", "Outline width", 0, 6)}
          {range("shadowX", "Shadow X", -20, 20)}
          {range("shadowY", "Shadow Y", -20, 20)}
          {range("blur", "Shadow blur / glow", 0, 30)}
          {range("depth", "3D depth layers", 1, 20)}
        </div>
      )}
    </div>
  );
}
