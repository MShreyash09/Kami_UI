import { useEffect, useId, useState, type ComponentType } from "react";
import { BankaiTransition } from "../registry/bankai-transition";
import { MalevolentShrine } from "../registry/malevolent-shrine";
import { InfiniteVoid } from "../registry/infinite-void";
import { MangekyouSharingan } from "../registry/mangekyou-sharingan";
import { RasenganChidoriToggle, type Theme } from "../registry/rasengan-chidori-toggle";
import { MangaPanels, type MangaPanel } from "../registry/manga-panel";
import { SpeedLines } from "../registry/speed-lines";
import { ImpactFrame } from "../registry/impact-frame";
import { KanjiStamp } from "../registry/kanji-stamp";
import { NameKanji, toKanji, DEFAULT_STYLE, textStyle, type KanjiStyle } from "../registry/name-kanji";
import { AuraButton } from "../registry/aura-button";
import { SpeechBubble } from "../registry/speech-bubble";
import { ScrollLoader } from "../registry/scroll-loader";
import { ShurikenLoader } from "../registry/shuriken-loader";
import { EntenLoader } from "../registry/enten-loader";
import { CometCompare } from "../registry/comet-compare";
import { BreathingToggle } from "../registry/breathing-toggle";
import { YinYangToggle } from "../registry/yin-yang-toggle";
import { HunterLanyard } from "../registry/hunter-lanyard";
import { NotFound } from "../registry/not-found";
import { CityScene, CountryScene } from "./scenes";
import { entries, type TransitionComp } from "./catalog";
import { MicIcon, toggleVoice } from "./VoiceDock";

/** The docs page owns the toggles' transition switch so Usage and the agent prompt can follow it. Other demos ignore these. */
export type DemoProps = {
  transition: boolean;
  setTransition: (v: boolean) => void;
  /** A demo that lets the visitor design something reports the matching code here. The docs page shows it as Usage. */
  setUsage: (code: string | undefined) => void;
};

function makeDemo(Comp: TransitionComp, theme: { go: string; back: string; ink: string; color: string }) {
  return function Demo() {
  const [open, setOpen] = useState(false);
  const [ura, setUra] = useState(false);
  const [speed, setSpeed] = useState(1);

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div
        className="w-full max-w-sm rounded-2xl border border-line bg-ink-3 p-6 transition-colors"
        style={ura ? { borderColor: `${theme.color}66`, background: `${theme.color}1a` } : undefined}
      >
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-mute">
          {ura ? "裏 · ura side" : "表 · omote side"}
        </p>
        <p className="mt-2 text-2xl font-bold">{ura ? "The other side of me." : "Hello, I build things."}</p>
        <p className="mt-1 text-sm text-mute">
          {ura ? "Anime, music, late-night side quests." : "Software engineer. Clean UI, fast backends."}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => setOpen(true)}
          disabled={open}
          className="rounded-full px-6 py-2.5 font-semibold transition hover:brightness-110 active:scale-95 disabled:opacity-50"
          style={{ background: theme.color, color: theme.ink, boxShadow: `0 0 30px -6px ${theme.color}` }}
        >
          {ura ? theme.back : theme.go}
        </button>
        <div className="flex rounded-full border border-line p-1 font-mono text-xs">
          {[0.5, 1, 2].map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`rounded-full px-3 py-1.5 transition ${speed === s ? "bg-paper text-ink" : "text-mute hover:text-paper"}`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-mute">Click anywhere or press Esc to skip.</p>

      <Comp open={open} speed={speed} onSwap={() => setUra((v) => !v)} onComplete={() => setOpen(false)} />
    </div>
  );
  };
}

const BankaiDemo = makeDemo(BankaiTransition, { go: "Release — 逆撫", back: "Seal — 戻る", ink: "#fff", color: "#ff3d7f" });
const ShrineDemo = makeDemo(MalevolentShrine, { go: "Expand — 伏魔御厨子", back: "Close domain", ink: "#fff", color: "#ff2a3d" });
const VoidDemo = makeDemo(InfiniteVoid, { go: "Expand — 無量空処", back: "Close domain", ink: "#05030f", color: "#7df9ff" });

const SharinganDemo = makeDemo(MangekyouSharingan, { go: "Awaken — 万華鏡", back: "Release genjutsu", ink: "#fff", color: "#e01b24" });

/** On/off for the toggles' full-screen transition. */
function TransitionSwitch({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs text-mute">
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} className="accent-current" />
      Screen transition when switching
    </label>
  );
}

function ToggleDemo({ transition, setTransition }: DemoProps) {
  const [theme, setTheme] = useState<Theme>("light");
  const dark = theme === "dark";
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div
        className="flex w-full max-w-sm items-start justify-between gap-4 rounded-2xl border p-6"
        style={dark ? { background: "#0c0a14", color: "#f4eee4", borderColor: "#2b2539" } : { background: "#f8f5ef", color: "#14111e", borderColor: "#e2dccf" }}
      >
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] opacity-60">{dark ? "夜 · dark mode" : "昼 · light mode"}</p>
          <p className="mt-2 text-2xl font-bold">{dark ? "Rasengan to light it up." : "Chidori to cut the lights."}</p>
        </div>
        <RasenganChidoriToggle theme={theme} onThemeChange={setTheme} transition={transition} />
      </div>
      <TransitionSwitch on={transition} set={setTransition} />
      {transition && <p className="text-xs text-mute">Click anywhere or press Esc to skip.</p>}
    </div>
  );
}

const samplePage: MangaPanel[][] = [
  [
    { title: "Chapter 1: Kami UI", sfx: "ドン", grow: 2, caption: "An anime component library. Bankai, domains and eye awakenings, as React.", tags: ["React", "motion", "shadcn"] },
    { title: "The hero", bubble: "I build fast backends and loud UIs.", grow: 1 },
  ],
  [
    { title: "Arc 2: Realtime chat", caption: "WebSockets, 10k concurrent users.", tags: ["Go", "Redis"] },
    { title: "Arc 3: Design system", sfx: "ゴゴゴ", caption: "Tokens, docs and a Figma kit.", tags: ["TS", "Storybook"] },
    { title: "To be continued…", bubble: "Hire me!", href: "#" },
  ],
];

function MangaDemo() {
  return <MangaPanels rows={samplePage} className="w-full max-w-3xl" rowHeight={260} />;
}

function SpeedLinesDemo() {
  const [trigger, setTrigger] = useState<"hover" | "always" | "scroll">("hover");
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <SpeedLines trigger={trigger} className="grid h-64 w-full max-w-lg place-items-center overflow-hidden rounded-2xl border border-line text-paper/70">
        <span className="font-jp text-6xl font-extrabold text-paper">集中!</span>
      </SpeedLines>
      <div className="flex rounded-full border border-line p-1 font-mono text-xs">
        {(["hover", "always", "scroll"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTrigger(t)}
            className={`rounded-full px-3 py-1.5 transition ${trigger === t ? "bg-paper text-ink" : "text-mute hover:text-paper"}`}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

function ImpactDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={() => setOpen(true)}
        disabled={open}
        className="rounded-full bg-paper px-8 py-3 font-black text-ink transition hover:brightness-110 active:scale-95 disabled:opacity-50"
      >
        Hit — ドン!!
      </button>
      <p className="text-xs text-mute">Inverts the screen, flashes focus lines and shakes the page. About 0.6 seconds.</p>
      <ImpactFrame open={open} onComplete={() => setOpen(false)} />
    </div>
  );
}

function StampDemo() {
  const [k, setK] = useState(0);
  return (
    <div className="flex flex-col items-center gap-8">
      <div key={k} className="flex flex-col gap-8">
        <KanjiStamp kanji="神" label="第一話 · Episode 1" trigger="mount">
          The Shadow Awakens
        </KanjiStamp>
        <KanjiStamp kanji="無量空処" label="第二話 · Episode 2" trigger="mount" delay={0.5} color="#3a5bd9" rotate={6}>
          Into the Void
        </KanjiStamp>
      </div>
      <button onClick={() => setK((v) => v + 1)} className="rounded-full border border-line px-4 py-1.5 font-mono text-xs text-mute hover:text-paper">
        Stamp again
      </button>
    </div>
  );
}

function NotFoundDemo() {
  return <NotFound fullScreen={false} homeHref="#/" />;
}

/** Usage code for the visitor's design. Only values that differ from the defaults are listed. */
function nameKanjiUsage(name: string, style: KanjiStyle) {
  const diff = (Object.keys(DEFAULT_STYLE) as (keyof KanjiStyle)[]).filter((k) => style[k] !== DEFAULT_STYLE[k]);
  // A plain attribute when the name is safe in JSX; otherwise a JSON string in braces.
  const nameAttr = /^[^"{}<>&\\\n\r]*$/.test(name) ? `"${name}"` : `{${JSON.stringify(name)}}`;
  const styleAttr = diff.length ? ` kanjiStyle={{ ${diff.map((k) => `${k}: ${JSON.stringify(style[k])}`).join(", ")} }}` : "";
  return `import { NameKanji } from "@/components/kami/name-kanji";

export function MyName() {
  return <NameKanji name=${nameAttr}${styleAttr} />;
}`;
}

/** The editor: type a name, see the kanji, katakana and meanings, then style it. Only the kanji text ships in the component. */
function NameKanjiDemo({ setUsage }: DemoProps) {
  const [name, setName] = useState("Shreyash");
  const [style, setStyle] = useState<KanjiStyle>(DEFAULT_STYLE);
  const id = useId();
  const chars = toKanji(name);
  const set = <K extends keyof KanjiStyle>(k: K, v: KanjiStyle[K]) => setStyle((s) => ({ ...s, [k]: v }));
  useEffect(() => setUsage(name.trim() ? nameKanjiUsage(name, style) : undefined), [name, style, setUsage]);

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
    <div className="flex w-full max-w-xl flex-col gap-6">
      <label htmlFor={id} className="sr-only">
        Your name
      </label>
      <input
        id={id}
        value={name}
        aria-describedby={`${id}-note`}
        maxLength={24}
        placeholder="Type your name"
        onChange={(e) => setName(e.target.value)}
        className="w-full rounded-xl border border-current/20 bg-transparent px-4 py-3 text-center text-lg outline-none focus:border-current/60"
      />
      <p id={`${id}-note`} className="-mt-4 text-center text-sm leading-relaxed opacity-80">
        Creative kanji based on approximate sounds. A reading can have several spellings, and this result may differ from an established name or word.
      </p>

      <figure className="flex min-h-48 flex-col items-center justify-center gap-4 overflow-x-auto py-4">
        {chars.length ? (
          <NameKanji name={name} kanjiStyle={style} className="whitespace-nowrap" />
        ) : (
          <div lang="ja" style={textStyle({ ...DEFAULT_STYLE, ...style })} className="whitespace-nowrap">
            名
          </div>
        )}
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
    </div>
  );
}

function AuraDemo() {
  const [n, setN] = useState(0);
  return (
    <div className="flex flex-col items-center gap-6 pt-10">
      <AuraButton onCharge={() => setN((v) => v + 1)}>Hold to arise</AuraButton>
      <p className="text-sm text-mute">{n ? `Released ${n} time${n > 1 ? "s" : ""}.` : "Press and hold with the mouse, touch, Space or Enter."}</p>
    </div>
  );
}

function BubbleDemo() {
  const [k, setK] = useState(0);
  return (
    <div className="flex flex-col items-center gap-10">
      <div key={k} className="flex flex-wrap items-start justify-center gap-x-12 gap-y-16 py-6">
        <SpeechBubble trigger="mount">I never go back on my word.</SpeechBubble>
        <SpeechBubble variant="thought" tail="right" trigger="mount">Wait… is this a genjutsu?</SpeechBubble>
        <SpeechBubble variant="shout" trigger="mount">Let's go!!</SpeechBubble>
      </div>
      <button onClick={() => setK((v) => v + 1)} className="rounded-full border border-line px-4 py-1.5 font-mono text-xs text-mute hover:text-paper">
        Say it again
      </button>
    </div>
  );
}

function ScrollDemo() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const load = (fail: boolean) => {
    setError(false);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setError(fail);
    }, 3000);
  };
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <ScrollLoader loading={loading} error={error} image lines={3} className="w-full max-w-md">
        <article className="overflow-hidden rounded-xl border border-line bg-ink-3">
          <div className="h-32 bg-[linear-gradient(135deg,#ff3d7f,#6c5cff)]" />
          <div className="p-5">
            <h3 className="text-xl font-bold">The Scroll of Sealing</h3>
            <p className="mt-2 text-sm text-mute">Loaded. The ink soaked in and the content was revealed right to left, the way a scroll is read.</p>
          </div>
        </article>
      </ScrollLoader>
      <div className="flex gap-2 font-mono text-xs">
        <button onClick={() => load(false)} className="rounded-full border border-line px-4 py-1.5 text-mute hover:text-paper">
          Load again
        </button>
        <button onClick={() => load(true)} className="rounded-full border border-line px-4 py-1.5 text-mute hover:text-paper">
          Load and fail
        </button>
      </div>
    </div>
  );
}

function ShurikenDemo() {
  const [page, setPage] = useState(false);
  const [card, setCard] = useState(true);
  // The card starts out loading, so the preview lands on its content.
  useEffect(() => {
    const t = setTimeout(() => setCard(false), 2000);
    return () => clearTimeout(t);
  }, []);
  const run = (set: (v: boolean) => void) => {
    set(true);
    setTimeout(() => set(false), 2500);
  };
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="grid h-40 w-full max-w-sm place-items-center rounded-2xl border border-line bg-[#0b0a10] p-6 text-[#f6f1e6]">
        <ShurikenLoader loading={card} fullScreen={false} size={56}>
          <div className="text-center">
            <p className="font-jp text-2xl font-extrabold">任務完了</p>
            <p className="mt-1 text-sm opacity-70">Mission data loaded.</p>
          </div>
        </ShurikenLoader>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={() => run(setCard)} className="rounded-full border border-line px-4 py-2 text-sm hover:border-sakura/60">
          Reload the card
        </button>
        <button onClick={() => run(setPage)} className="rounded-full bg-sakura px-4 py-2 text-sm font-semibold text-white">
          Simulate a page load
        </button>
      </div>
      <ShurikenLoader loading={page} />
    </div>
  );
}

function EntenDemo() {
  const [page, setPage] = useState(false);
  const [card, setCard] = useState(true);
  // The card starts out loading and finishes on its own, so the preview plays the whole sequence.
  useEffect(() => {
    const t = setTimeout(() => setCard(false), 4000);
    return () => clearTimeout(t);
  }, []);
  const run = (set: (v: boolean) => void) => {
    set(true);
    setTimeout(() => set(false), 4000);
  };
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="grid min-h-80 w-full max-w-sm place-items-center rounded-2xl border border-line bg-[#0b0a10] p-6 text-[#e9e3d6]">
        <EntenLoader loading={card} fullScreen={false} size={250}>
          <div className="text-center">
            <p className="font-jp text-3xl font-extrabold text-[#e3352b]">淵天</p>
            <p className="mt-1 text-sm opacity-70">Ready.</p>
          </div>
        </EntenLoader>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={() => run(setCard)} className="rounded-full border border-line px-4 py-2 text-sm hover:border-sakura/60">
          Replay in the card
        </button>
        <button onClick={() => run(setPage)} className="rounded-full bg-sakura px-4 py-2 text-sm font-semibold text-white">
          Simulate a page load
        </button>
      </div>
      <EntenLoader loading={page} />
    </div>
  );
}

function CometDemo() {
  return (
    <CometCompare
      before={<CityScene />}
      after={<CountryScene />}
      beforeLabel="City · 東京"
      afterLabel="Country · 田舎"
      className="aspect-[4/3] w-full max-w-2xl"
    />
  );
}

function BreathingDemo({ transition, setTransition }: DemoProps) {
  const [theme, setTheme] = useState<Theme>("light");
  const dark = theme === "dark";
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div
        className="flex w-full max-w-sm items-center justify-between gap-4 rounded-2xl border p-6"
        style={dark ? { background: "#0d0619", color: "#f1e4ff", borderColor: "#3b1f5e" } : { background: "#fff8ee", color: "#3a0a0f", borderColor: "#f3d2b3" }}
      >
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] opacity-60">{dark ? "月の呼吸 · Moon Breathing" : "日の呼吸 · Sun Breathing"}</p>
          <p className="mt-2 text-2xl font-bold">{dark ? "The night is mine." : "Burn bright."}</p>
        </div>
        <BreathingToggle theme={theme} onThemeChange={setTheme} transition={transition} />
      </div>
      <TransitionSwitch on={transition} set={setTransition} />
      {transition && <p className="text-xs text-mute">Click anywhere or press Esc to skip.</p>}
    </div>
  );
}

function YinYangDemo({ transition, setTransition }: DemoProps) {
  const [theme, setTheme] = useState<Theme>("light");
  const dark = theme === "dark";
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div
        className="flex w-full max-w-sm items-center justify-between gap-4 rounded-2xl border p-6"
        style={dark ? { background: "#0b0a10", color: "#f6f1e6", borderColor: "#2c2838" } : { background: "#f6f1e6", color: "#0b0a10", borderColor: "#ddd3c0" }}
      >
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] opacity-60">{dark ? "陰 · Yin" : "陽 · Yang"}</p>
          <p className="mt-2 text-2xl font-bold">{dark ? "Rest in the dark." : "Rise with the light."}</p>
        </div>
        <YinYangToggle theme={theme} onThemeChange={setTheme} transition={transition} />
      </div>
      <TransitionSwitch on={transition} set={setTransition} />
      {transition && <p className="text-xs text-mute">Click anywhere or press Esc to skip.</p>}
    </div>
  );
}

function LanyardDemo() {
  // Everything stays in this tab's memory: the photo is read and cropped locally, nothing is uploaded or saved.
  const [name, setName] = useState("Shreyash");
  const [title, setTitle] = useState("Frontend Hunter");
  const [license, setLicense] = useState("No. 405");
  const [img, setImg] = useState<HTMLImageElement>();
  const [crop, setCrop] = useState<Crop>({ x: 50, y: 50, zoom: 1 });
  const [card, setCard] = useState({ name: "Shreyash", title: "Frontend Hunter", license: "No. 405", photo: undefined as string | undefined, n: 0 });

  const field = "w-full rounded-md border border-line bg-ink-2 px-2 py-1.5 text-sm text-paper";
  return (
    <div className="flex w-full flex-col items-center gap-2">
      {/* A new key remounts the card so it swings back in with the new details. */}
      <HunterLanyard key={card.n} name={card.name || "Hunter"} title={card.title} license={card.license} photo={card.photo} width={300} className="max-w-xl" />
      <p className="text-xs text-mute">Drag and throw the card. Click it, or focus it and press Enter, to flip. Arrow keys swing it.</p>
      <form
        className="grid w-full max-w-xl gap-2 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const photo = img && cropPhoto(img, crop);
          setCard((c) => ({ name: name.trim(), title, license, photo, n: c.n + 1 }));
        }}
      >
        <label className="text-xs text-mute">Name<input className={field} value={name} maxLength={24} onChange={(e) => setName(e.target.value)} /></label>
        <label className="text-xs text-mute">Title<input className={field} value={title} maxLength={28} onChange={(e) => setTitle(e.target.value)} /></label>
        <label className="text-xs text-mute">License<input className={field} value={license} maxLength={16} onChange={(e) => setLicense(e.target.value)} /></label>
        <label className="text-xs text-mute">Photo
          <input
            type="file"
            accept="image/*"
            className={field}
            onChange={(e) => {
              const f = e.target.files?.[0];
              setCrop({ x: 50, y: 50, zoom: 1 });
              if (!f) return setImg(undefined);
              const i = new Image();
              i.onload = () => setImg(i);
              i.src = URL.createObjectURL(f);
            }}
          />
        </label>
        {img && <PhotoCropper img={img} crop={crop} onChange={setCrop} />}
        <button type="submit" className="rounded-md bg-paper px-3 py-2 text-sm font-semibold text-ink sm:col-span-2">
          Register card
        </button>
      </form>
      <p className="text-xs text-mute">Your name and photo never leave this browser tab. Nothing is uploaded or saved; refresh and it's gone.</p>
    </div>
  );
}

interface Crop {
  /** Focal point in % of the overflow, like CSS background-position. */
  x: number;
  y: number;
  zoom: number;
}

// Same shape as the photo window on the card's front (180 × 128).
const WIN_W = 180;
const WIN_H = 128;

/** Size of the image when it covers a cw × ch box at this zoom. */
function coverSize(img: HTMLImageElement, cw: number, ch: number, zoom: number) {
  const k = Math.max(cw / img.naturalWidth, ch / img.naturalHeight) * zoom;
  return { w: img.naturalWidth * k, h: img.naturalHeight * k };
}

/** Crop to the card window locally with a canvas. Returns a data URL; nothing leaves the page. */
function cropPhoto(img: HTMLImageElement, { x, y, zoom }: Crop) {
  const cw = WIN_W * 3;
  const ch = WIN_H * 3;
  const { w, h } = coverSize(img, cw, ch, zoom);
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  canvas.getContext("2d")!.drawImage(img, (-(w - cw) * x) / 100, (-(h - ch) * y) / 100, w, h);
  return canvas.toDataURL("image/jpeg", 0.9);
}

/** Preview of the card's photo window: drag to move the photo, slider to zoom. */
function PhotoCropper({ img, crop, onChange }: { img: HTMLImageElement; crop: Crop; onChange: (c: Crop) => void }) {
  const box = { w: 270, h: (270 * WIN_H) / WIN_W };
  const { w, h } = coverSize(img, box.w, box.h, crop.zoom);
  const clamp = (v: number) => Math.max(0, Math.min(100, v));
  const nudge = (dx: number, dy: number) =>
    onChange({ ...crop, x: w > box.w ? clamp(crop.x - (dx / (w - box.w)) * 100) : 50, y: h > box.h ? clamp(crop.y - (dy / (h - box.h)) * 100) : 50 });

  return (
    <div className="flex flex-col items-center gap-2 sm:col-span-2">
      <p className="text-xs text-mute">Drag the photo to move it, or use the arrow keys. Use the slider to zoom.</p>
      <div
        role="img"
        tabIndex={0}
        aria-label="Photo position preview. Arrow keys move the photo."
        className="cursor-move touch-none rounded-md border-2 border-paper outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        style={{
          width: box.w,
          height: box.h,
          backgroundImage: `url(${img.src})`,
          backgroundSize: `${w}px ${h}px`,
          backgroundPosition: `${crop.x}% ${crop.y}%`,
          backgroundRepeat: "no-repeat",
        }}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => e.buttons && nudge(e.movementX, e.movementY)}
        onKeyDown={(e) => {
          const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
          if (!d) return;
          e.preventDefault();
          nudge(d[0], d[1]);
        }}
      />
      <label className="flex w-full max-w-[270px] items-center gap-2 text-xs text-mute">
        Zoom
        <input type="range" min={1} max={3} step={0.01} value={crop.zoom} className="flex-1" onChange={(e) => onChange({ ...crop, zoom: +e.target.value })} />
      </label>
    </div>
  );
}

function VoiceDemo() {
  return (
    <div className="flex max-w-md flex-col items-center gap-6 text-center">
      <button
        onClick={toggleVoice}
        className="grid size-20 place-items-center rounded-full bg-sakura text-white shadow-[0_0_40px_-6px_var(--color-sakura)] transition hover:brightness-110 active:scale-95"
        aria-label="Toggle voice commands"
      >
        <MicIcon className="size-8" />
      </button>
      <p className="text-sm text-mute">
        This turns on the site-wide mic at the bottom right. Allow microphone access, then say one of these. It works on any page.
      </p>
      <ul className="flex flex-wrap justify-center gap-2">
        {entries
          .filter((e) => e.say)
          .map((e) => (
            <li key={e.slug} className="rounded-full border border-line bg-ink-3 px-3 py-1.5 font-mono text-xs text-paper/90">
              “{e.say}”
            </li>
          ))}
      </ul>
    </div>
  );
}

/** Live previews by slug. */
export const demos: Record<string, ComponentType<DemoProps>> = {
  "bankai-transition": BankaiDemo,
  "malevolent-shrine": ShrineDemo,
  "infinite-void": VoidDemo,
  "mangekyou-sharingan": SharinganDemo,
  "rasengan-chidori-toggle": ToggleDemo,
  "enten-loader": EntenDemo,
  "shuriken-loader": ShurikenDemo,
  "scroll-loader": ScrollDemo,
  "comet-compare": CometDemo,
  "breathing-toggle": BreathingDemo,
  "yin-yang-toggle": YinYangDemo,
  "hunter-lanyard": LanyardDemo,
  "voice-command": VoiceDemo,
  "speed-lines": SpeedLinesDemo,
  "impact-frame": ImpactDemo,
  "kanji-stamp": StampDemo,
  "name-kanji": NameKanjiDemo,
  "aura-button": AuraDemo,
  "manga-panel": MangaDemo,
  "not-found": NotFoundDemo,
  "speech-bubble": BubbleDemo,
};
