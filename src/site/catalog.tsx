import { useState, type ComponentType } from "react";
import { BankaiTransition, SakanadeEmblem } from "../registry/bankai-transition";
import bankaiSource from "../registry/bankai-transition.tsx?raw";
import { MalevolentShrine, ShrineEmblem } from "../registry/malevolent-shrine";
import shrineSource from "../registry/malevolent-shrine.tsx?raw";
import { InfiniteVoid, VoidEye } from "../registry/infinite-void";
import voidSource from "../registry/infinite-void.tsx?raw";
import { MangekyouSharingan, SharinganEye } from "../registry/mangekyou-sharingan";
import sharinganSource from "../registry/mangekyou-sharingan.tsx?raw";
import voiceSource from "../registry/voice-command.tsx?raw";
import { MicIcon, toggleVoice } from "./VoiceDock";

export interface Prop {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface Entry {
  slug: string;
  name: string;
  jp: string;
  category: string;
  description: string;
  soon?: boolean;
  source?: string;
  deps?: string[];
  usage?: string;
  props?: Prop[];
  notes?: string[];
  credit?: string;
  Demo?: ComponentType;
  Thumb?: ComponentType;
  /** Full-screen transition the voice dock can cast. */
  Comp?: TransitionComp;
  /** What to say, shown to the user. */
  say?: string;
  /** Everything the recogniser might hear for it. */
  phrases?: string[];
}

export type TransitionComp = ComponentType<{
  open: boolean;
  speed?: number;
  onSwap?: () => void;
  onComplete?: () => void;
}>;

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

function SharinganThumb() {
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,#e01b2433,transparent_60%)]">
      <SharinganEye className="w-64 transition-transform duration-700 group-hover:scale-110" />
      <span className="absolute right-4 top-3 font-jp text-xl font-extrabold text-[#e01b24] [writing-mode:vertical-rl]">万華鏡</span>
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

function VoiceThumb() {
  return (
    <div className="relative flex h-full items-center justify-center">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="absolute size-20 rounded-full border border-sakura/40 transition-transform duration-700 group-hover:scale-[2.2] group-hover:opacity-0"
          style={{ transitionDelay: `${i * 120}ms`, scale: 1 + i * 0.35 }}
        />
      ))}
      <span className="grid size-16 place-items-center rounded-full bg-sakura text-white shadow-[0_0_30px_-4px_var(--color-sakura)]">
        <MicIcon className="size-7" />
      </span>
      <span className="absolute bottom-3 right-4 font-jp text-2xl font-extrabold text-gold/80">詠唱</span>
    </div>
  );
}

function ShrineThumb() {
  return (
    <div className="relative flex h-full items-end justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_110%,#ff2a3d55,transparent_65%)]">
      <ShrineEmblem className="h-40 w-auto translate-y-3 transition-transform duration-700 ease-out group-hover:translate-y-0 group-hover:scale-105" />
      <span className="absolute left-4 top-3 font-jp text-xl font-extrabold text-[#ff2a3d] [writing-mode:vertical-rl]">伏魔御厨子</span>
      <span className="absolute left-0 top-1/2 h-px w-full -rotate-12 scale-x-0 bg-white shadow-[0_0_12px_#ff2a3d] transition-transform duration-300 group-hover:scale-x-100" />
    </div>
  );
}

function VoidThumb() {
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,#7b4dff33,transparent_60%)]">
      <VoidEye className="size-40 transition-transform duration-700 group-hover:scale-110" />
      <span className="absolute bottom-3 right-4 font-jp text-2xl font-extrabold text-[#7df9ff]">無量空処</span>
    </div>
  );
}

function BankaiThumb() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="absolute size-40 rounded-full border border-sakura/30 transition-transform duration-700 group-hover:scale-150 group-hover:opacity-0" />
      <SakanadeEmblem className="h-36 w-auto rotate-[-18deg] drop-shadow-[0_0_24px_rgba(255,61,127,.45)] transition-transform duration-[900ms] ease-out group-hover:rotate-[342deg]" />
      <span className="absolute bottom-3 right-4 font-jp text-3xl font-extrabold text-gold/80">逆撫</span>
    </div>
  );
}

const domainProps = (label: string, kanji: string, accent: string, extra: Prop[] = []): Prop[] => [
  { name: "open", type: "boolean", description: "Expands the domain when it becomes true. Set it back to false in onComplete." },
  { name: "onSwap", type: "() => void", description: "Fires while the screen is fully covered. Swap content here." },
  { name: "onComplete", type: "() => void", description: "Fires once the overlay is gone." },
  { name: "callout", type: "string", default: '"Domain Expansion"', description: "Small label above the 領域展開 chant." },
  { name: "sigil", type: "string", default: `"${kanji}"`, description: "Domain name in kanji." },
  { name: "sigilLabel", type: "string", default: `"${label}"`, description: "Domain name in English." },
  { name: "emblem", type: "ReactNode", description: "Replaces the centrepiece artwork." },
  { name: "audioSrc", type: "string", description: "Optional sound played with the chant. Bring your own file." },
  { name: "speed", type: "number", default: "1", description: "Playback multiplier. 2 is twice as fast." },
  { name: "accent", type: "string", default: `"${accent}"`, description: "Main glow colour." },
  ...extra,
];

const domainNotes = [
  "Respects prefers-reduced-motion: it does a short black fade with the same onSwap and onComplete calls.",
  "Click anywhere or press Escape to skip. onSwap still fires exactly once.",
  "Locks page scroll while open and announces itself to screen readers.",
];

const usageFor = (comp: string, slug: string) => `import { useState } from "react";
import { ${comp} } from "@/components/kage/${slug}";

export function DomainButton() {
  const [open, setOpen] = useState(false);
  const [inside, setInside] = useState(false);

  return (
    <>
      <button onClick={() => setOpen(true)}>Domain Expansion</button>
      <${comp}
        open={open}
        onSwap={() => setInside((v) => !v)}
        onComplete={() => setOpen(false)}
      />
    </>
  );
}`;

export const entries: Entry[] = [
  {
    slug: "bankai-transition",
    name: "Bankai Transition",
    jp: "卍解",
    category: "Transitions",
    description:
      "A full-screen release sequence: the callout, a mirrored exit, a spinning blade with shockwaves, a kanji flash and a slash that whites out the screen. Your content swaps underneath the flash.",
    source: bankaiSource,
    deps: ["motion"],
    Demo: BankaiDemo,
    Thumb: BankaiThumb,
    Comp: BankaiTransition,
    say: "Bankai",
    phrases: ["bankai", "bunkai", "bonkai", "bankay", "bangkai", "van kai", "卍解"],
    usage: `import { useState } from "react";
import { BankaiTransition } from "@/components/kage/bankai-transition";

export function FlipFooter() {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<"pro" | "personal">("pro");

  return (
    <>
      <button onClick={() => setOpen(true)}>Flip — 逆撫</button>
      <BankaiTransition
        open={open}
        onSwap={() => setSide((s) => (s === "pro" ? "personal" : "pro"))}
        onComplete={() => setOpen(false)}
      />
    </>
  );
}`,
    props: [
      { name: "open", type: "boolean", description: "Starts the sequence when it becomes true. Set it back to false in onComplete." },
      { name: "onSwap", type: "() => void", description: "Fires at the peak of the white flash, while the screen is fully covered. Swap content here." },
      { name: "onComplete", type: "() => void", description: "Fires once the overlay has faded out." },
      { name: "callout", type: "string", default: '"Bankai"', description: "Text shown first." },
      { name: "sigil", type: "string", default: '"逆撫"', description: "Kanji flashed at the end of the spin." },
      { name: "sigilLabel", type: "string", default: '"Sakanade"', description: "Romanized label under the kanji." },
      { name: "emblem", type: "ReactNode", default: "<SakanadeEmblem />", description: "What spins in the centre. Pass any SVG or image." },
      { name: "audioSrc", type: "string", description: "Optional sound played with the callout. Bring your own file." },
      { name: "speed", type: "number", default: "1", description: "Playback multiplier. 2 is twice as fast." },
      { name: "accent", type: "string", default: '"#ff3d7f"', description: "Ring, slash and glow colour." },
      { name: "secondary", type: "string", default: '"#f5b83d"', description: "Kanji and first glow colour." },
    ],
    notes: [
      "Respects prefers-reduced-motion: it does a short black fade with the same onSwap and onComplete calls.",
      "Click anywhere or press Escape to skip. onSwap still fires exactly once.",
      "Locks page scroll while the overlay is visible and announces itself to screen readers.",
      "SVG gradient IDs come from useId, so multiple emblems can share a page.",
    ],
    credit: "A fan tribute to Shinji Hirako's Bankai, Sakanade, from Bleach by Tite Kubo. Not affiliated with the series or its owners.",
  },
  {
    slug: "malevolent-shrine",
    name: "Malevolent Shrine",
    jp: "伏魔御厨子",
    category: "Domain Expansions",
    description:
      "A crimson domain expansion. The 領域展開 chant stamps in, a blood sky floods upward, a horned shrine with a fanged gate rises from a field of skulls, and a barrage of Dismantle and Cleave slashes shakes the screen. Then the screen is cut in two and falls away.",
    source: shrineSource,
    deps: ["motion"],
    Demo: ShrineDemo,
    Thumb: ShrineThumb,
    Comp: MalevolentShrine,
    say: "Domain Expansion: Malevolent Shrine",
    phrases: ["malevolent", "shrine", "伏魔御厨子"],
    usage: usageFor("MalevolentShrine", "malevolent-shrine"),
    props: domainProps("Malevolent Shrine", "伏魔御厨子", "#ff2a3d"),
    notes: [...domainNotes, "The final cut is drawn with SVG, so it lines up with the split at any screen size."],
    credit:
      "A fan tribute to Ryomen Sukuna's domain expansion from Jujutsu Kaisen by Gege Akutami. The shrine artwork is original. Not affiliated with the series or its owners.",
  },
  {
    slug: "infinite-void",
    name: "Infinite Void",
    jp: "無量空処",
    category: "Domain Expansions",
    description:
      "A cosmic domain expansion. The void tears open from a single point, stars stream past at warp speed, and a crystalline eye wrapped in rings of infinity fills the screen. Then information overload whites everything out.",
    source: voidSource,
    deps: ["motion"],
    Demo: VoidDemo,
    Thumb: VoidThumb,
    Comp: InfiniteVoid,
    say: "Domain Expansion: Infinite Void",
    phrases: ["infinite void", "unlimited void", "infinity void", "infinite", "unlimited", "無量空処"],
    usage: usageFor("InfiniteVoid", "infinite-void"),
    props: domainProps("Unlimited Void", "無量空処", "#7df9ff", [
      { name: "secondary", type: "string", default: '"#7b4dff"', description: "Nebula and inner ring colour." },
    ]),
    notes: [...domainNotes, "The white-out dissolves straight into your new content, with no hard cut."],
    credit:
      "A fan tribute to Satoru Gojo's domain expansion, Unlimited Void (無量空処), from Jujutsu Kaisen by Gege Akutami. The eye artwork is original. Not affiliated with the series or its owners.",
  },
  {
    slug: "mangekyou-sharingan",
    name: "Mangekyō Sharingan",
    jp: "万華鏡写輪眼",
    category: "Dōjutsu",
    description:
      "An eye opens in the dark, blinks once, and its three tomoe spin faster and faster until they blur into an awakened pinwheel. The camera dives into the pupil, and when the dark lifts, a burst of crow feathers scatters across your new content.",
    source: sharinganSource,
    deps: ["motion"],
    Demo: SharinganDemo,
    Thumb: SharinganThumb,
    Comp: MangekyouSharingan,
    say: "Mangekyō Sharingan",
    phrases: ["sharingan", "sharingun", "sharing an", "sharing on", "mangekyo", "mangekyou", "manga kyo", "mange kyo", "写輪眼"],
    usage: usageFor("MangekyouSharingan", "mangekyou-sharingan"),
    props: [
      { name: "open", type: "boolean", description: "Awakens the eye when it becomes true. Set it back to false in onComplete." },
      { name: "onSwap", type: "() => void", description: "Fires when the pupil fills the screen. Swap content here." },
      { name: "onComplete", type: "() => void", description: "Fires once the last feather is gone." },
      { name: "sigil", type: "string", default: '"万華鏡写輪眼"', description: "Name in kanji, written vertically." },
      { name: "sigilLabel", type: "string", default: '"Mangekyō Sharingan"', description: "Name in English." },
      { name: "emblem", type: "ReactNode", default: "<PinwheelPattern />", description: "SVG <g> drawn in the iris when the eye awakens, centred on 0,0 with a radius of about 60." },
      { name: "audioSrc", type: "string", description: "Optional sound played as the eye opens. Bring your own file." },
      { name: "speed", type: "number", default: "1", description: "Playback multiplier. 2 is twice as fast." },
      { name: "accent", type: "string", default: '"#e01b24"', description: "Iris and glow colour." },
    ],
    notes: [
      ...domainNotes,
      "Pass your own emblem to design a custom Mangekyō pattern. Any SVG group centred on 0,0 works.",
    ],
    credit:
      "A fan tribute to the Mangekyō Sharingan from Naruto by Masashi Kishimoto. The eye and pinwheel pattern are original artwork. Not affiliated with the series or its owners.",
  },
  {
    slug: "voice-command",
    name: "Voice Command",
    jp: "詠唱",
    category: "Utilities",
    description:
      "Call your attacks out loud. A tiny hook around the browser's built-in speech recognition that fires an action when a phrase is heard. Say \"Bankai\" and the Bankai Transition plays. No dependencies.",
    source: voiceSource,
    deps: [],
    Demo: VoiceDemo,
    Thumb: VoiceThumb,
    usage: `import { useState } from "react";
import { useVoiceCommands } from "@/components/kage/voice-command";
import { BankaiTransition } from "@/components/kage/bankai-transition";
import { InfiniteVoid } from "@/components/kage/infinite-void";

export function Incantation() {
  const [active, setActive] = useState<"bankai" | "void" | null>(null);

  const voice = useVoiceCommands([
    // List the ways a recogniser tends to mishear each word.
    { phrases: ["bankai", "bunkai", "ban kai"], action: () => setActive("bankai") },
    { phrases: ["infinite void", "unlimited void"], action: () => setActive("void") },
  ]);

  return (
    <>
      <button onClick={voice.toggle} disabled={!voice.supported}>
        {voice.listening ? "Listening…" : "Start chanting"}
      </button>
      <p>{voice.transcript}</p>

      <BankaiTransition open={active === "bankai"} onComplete={() => setActive(null)} />
      <InfiniteVoid open={active === "void"} onComplete={() => setActive(null)} />
    </>
  );
}`,
    props: [
      { name: "commands", type: "{ phrases: string[]; action: () => void }[]", description: "Phrases are matched anywhere in what was heard, ignoring case, spaces, accents and punctuation. The first matching command wins." },
      { name: "options.lang", type: "string", default: '"en-US"', description: 'Recognition language. Use "ja-JP" to chant in Japanese, for example 卍解.' },
      { name: "→ supported", type: "boolean", description: "False in browsers without speech recognition, such as Firefox." },
      { name: "→ listening", type: "boolean", description: "True while the microphone is open." },
      { name: "→ transcript", type: "string", description: "The latest thing heard, partial results included." },
      { name: "→ error", type: "string | null", description: "Set when the mic is blocked or recognition can't reach its service." },
      { name: "→ start / stop / toggle", type: "() => void", description: "Control listening. Start from a click, because browsers ask for mic permission." },
    ],
    notes: [
      "Works in Chrome, Edge and Safari. Firefox has no speech recognition, so check supported and offer buttons as a fallback.",
      "Chrome and Edge send the audio to their speech service to transcribe it. Tell your users before you turn the mic on.",
      "Listening is continuous. The browser ends sessions after silence, and the hook restarts them until stop() is called.",
      "Each spoken result fires at most once, so the action doesn't repeat while the recogniser refines its guess.",
    ],
  },
  { slug: "speed-lines", name: "Speed Lines", jp: "集中線", category: "Backgrounds", soon: true, description: "Radial focus lines that intensify on hover or scroll." },
  { slug: "impact-frame", name: "Impact Frame", jp: "衝撃", category: "Effects", soon: true, description: "An inverted flash frame with screen shake for big moments." },
  { slug: "kanji-stamp", name: "Kanji Stamp", jp: "判子", category: "Text", soon: true, description: "Episode-title style text that stamps onto the page." },
  { slug: "aura-button", name: "Aura Button", jp: "霊圧", category: "Inputs", soon: true, description: "A button that charges an aura while held." },
  { slug: "manga-panel", name: "Manga Panel", jp: "コマ", category: "Layout", soon: true, description: "Panel grid with angled gutters and reveal-on-scroll." },
  { slug: "speech-bubble", name: "Speech Bubble", jp: "吹き出し", category: "Text", soon: true, description: "Speech, thought and shout bubbles with a typed reveal." },
];
