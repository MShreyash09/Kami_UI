import type { CSSProperties } from "react";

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

/** The look you get when `kanjiStyle` is left out. */
export const DEFAULT_STYLE: KanjiStyle = {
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

/** The CSS for a look, to spread onto your own element. */
export function textStyle(s: KanjiStyle): CSSProperties {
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
  /** A name in Latin letters, such as "Shreyash". It is written in kanji by sound. */
  name: string;
  /** The look; anything left out uses DEFAULT_STYLE. */
  kanjiStyle?: Partial<KanjiStyle>;
  className?: string;
}

/**
 * A name written in kanji (ateji, chosen for sound) and styled as ink with an outline and stacked shadows.
 * Renders only the text. For the katakana or the meaning of each character, use `toKanji(name)`.
 */
export function NameKanji({ name, kanjiStyle, className = "" }: NameKanjiProps) {
  const kanji = toKanji(name).map((c) => c.kanji).join("");
  if (!kanji) return null;
  return (
    <span lang="ja" className={`inline-block ${className}`} style={textStyle({ ...DEFAULT_STYLE, ...kanjiStyle })}>
      {kanji}
    </span>
  );
}
