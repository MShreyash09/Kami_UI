import { type ComponentType } from "react";
import { SakanadeEmblem } from "../registry/bankai-transition";
import { ShrineEmblem } from "../registry/malevolent-shrine";
import { VoidEye } from "../registry/infinite-void";
import { SharinganEye } from "../registry/mangekyou-sharingan";
import { Rasengan, ChidoriOrb } from "../registry/rasengan-chidori-toggle";
import { MangaPanels } from "../registry/manga-panel";
import { SpeedLines } from "../registry/speed-lines";
import { KanjiStamp } from "../registry/kanji-stamp";
import { SpeechBubble } from "../registry/speech-bubble";
import { ScrollLoader } from "../registry/scroll-loader";
import { Shuriken } from "../registry/shuriken-loader";
import { Enten } from "../registry/enten-loader";
import { CometCompare } from "../registry/comet-compare";
import { SunEmblem, MoonEmblem } from "../registry/breathing-toggle";
import { YinYang } from "../registry/yin-yang-toggle";
import { HunterLanyard } from "../registry/hunter-lanyard";
import { NotFound } from "../registry/not-found";
import { CityScene, CountryScene } from "./scenes";
import { MicIcon } from "./VoiceDock";

function SharinganThumb() {
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,#e01b2433,transparent_60%)]">
      <SharinganEye className="w-64 transition-transform duration-700 group-hover:scale-110" />
      <span className="absolute right-4 top-3 font-jp text-xl font-extrabold text-[#e01b24] [writing-mode:vertical-rl]">万華鏡</span>
    </div>
  );
}

function ToggleThumb() {
  return (
    <div className="relative flex h-full items-center justify-center gap-10 overflow-hidden bg-[linear-gradient(115deg,#0b1830_50%,#f1ebff_50%)]">
      <Rasengan className="size-28 transition-transform duration-700 group-hover:scale-110" />
      <ChidoriOrb className="size-28 transition-transform duration-700 group-hover:scale-110" />
      <span className="absolute left-4 top-3 font-jp text-xl font-extrabold text-[#4cc9ff]">螺旋丸</span>
      <span className="absolute bottom-3 right-4 font-jp text-xl font-extrabold text-[#0a0014]">千鳥</span>
    </div>
  );
}

function MangaThumb() {
  return (
    <div className="flex h-full items-center justify-center p-4">
      <MangaPanels
        rows={[[{ title: "Ch. 1", sfx: "ドン", grow: 2 }, { title: "Ch. 2" }], [{ title: "Ch. 3" }, { title: "Ch. 4", grow: 2 }]]}
        rowHeight={90}
        slant={14}
        gap={8}
        className="w-full transition-transform duration-700 group-hover:scale-105"
      />
    </div>
  );
}

function SpeedLinesThumb() {
  return (
    <SpeedLines trigger="hover" className="grid h-full place-items-center text-paper/40">
      <span className="font-jp text-5xl font-extrabold text-paper">集中線</span>
    </SpeedLines>
  );
}

function ImpactThumb() {
  return (
    <div className="grid h-full place-items-center bg-white transition duration-150 group-hover:invert">
      <span className="rotate-[-8deg] font-jp text-6xl font-extrabold text-black [-webkit-text-stroke:2px_#fff] [paint-order:stroke_fill]">ドン!!</span>
    </div>
  );
}

function NotFoundThumb() {
  return (
    // The real page, scaled down. inert keeps its link out of the tab order inside the card link.
    <div inert className="h-full overflow-hidden">
      <div className="h-[200%] w-[200%] origin-top-left scale-50">
        <NotFound fullScreen={false} className="h-full !rounded-none" message="" />
      </div>
    </div>
  );
}

function StampThumb() {
  return (
    <div className="grid h-full place-items-center">
      <KanjiStamp kanji="判子" className="scale-125" />
    </div>
  );
}

function NameKanjiThumb() {
  return (
    <div className="grid h-full place-items-center">
      <span className="font-jp text-6xl font-extrabold text-paper [text-shadow:2px_2px_#d62828,4px_4px_#d62828,6px_6px_#d62828]">名前</span>
    </div>
  );
}

function AuraThumb() {
  return (
    <div className="grid h-full place-items-center">
      <span className="bg-[#0a0612] px-8 py-3 text-lg font-black uppercase tracking-[0.3em] text-[#efe3ff] shadow-[0_0_20px_2px_#9b4dff55,inset_0_0_0_1.5px_#9b4dff] transition-shadow duration-500 [text-shadow:0_0_10px_#9b4dff] group-hover:shadow-[0_0_60px_18px_#9b4dffaa,inset_0_0_0_1.5px_#9b4dff]">
        Arise
      </span>
    </div>
  );
}

function BubbleThumb() {
  return (
    <div className="grid h-full place-items-center">
      <SpeechBubble variant="shout" trigger="mount" className="transition-transform duration-500 group-hover:scale-110">
        Let's go!!
      </SpeechBubble>
    </div>
  );
}

function EntenThumb() {
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden bg-[#0b0a10]">
      <Enten className="h-[92%] transition-transform duration-700 group-hover:scale-105" />
      <span className="absolute left-4 top-3 font-jp text-xl font-extrabold text-[#e3352b] [writing-mode:vertical-rl]">淵天</span>
    </div>
  );
}

function ShurikenThumb() {
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,#2a2440,#0b0a10_70%)] text-[#cfd6e0]">
      <div className="size-32 animate-spin [animation-duration:2.4s] group-hover:[animation-duration:.5s]">
        <Shuriken trails className="size-full" />
      </div>
      <span className="absolute right-4 top-3 font-jp text-xl font-extrabold text-[#e0245e] [writing-mode:vertical-rl]">手裏剣</span>
    </div>
  );
}

function ScrollThumb() {
  return (
    <div className="grid h-full place-items-center px-8">
      <ScrollLoader loading lines={2} className="w-full max-w-60 transition-transform duration-700 group-hover:scale-105" />
    </div>
  );
}

function CometThumb() {
  return <CometCompare before={<CityScene />} after={<CountryScene />} initial={45} className="h-full w-full rounded-none" />;
}

function BreathingThumb() {
  return (
    <div className="relative flex h-full items-center justify-center gap-10 overflow-hidden bg-[linear-gradient(115deg,#fff1dc_50%,#0d0619_50%)]">
      <SunEmblem className="size-28 transition-transform duration-700 group-hover:scale-110" />
      <MoonEmblem className="size-28 transition-transform duration-700 group-hover:scale-110" />
      <span className="absolute left-4 top-3 font-jp text-xl font-extrabold text-[#c1121f]">日の呼吸</span>
      <span className="absolute bottom-3 right-4 font-jp text-xl font-extrabold text-[#d9b8ff]">月の呼吸</span>
    </div>
  );
}

function YinYangThumb() {
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden bg-[linear-gradient(115deg,#f6f1e6_50%,#0b0a10_50%)]">
      <YinYang className="size-36 transition-transform duration-700 group-hover:rotate-180" />
      <span className="absolute left-4 top-3 font-jp text-xl font-extrabold text-[#0b0a10]">陽</span>
      <span className="absolute bottom-3 right-4 font-jp text-xl font-extrabold text-[#f6f1e6]">陰</span>
    </div>
  );
}

function LanyardThumb() {
  return (
    <div className="pointer-events-none h-full">
      <HunterLanyard name="Hunter" width={88} length={2} height={192} />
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

/** Card and hero artwork by slug. Loaded on demand so the home page entry stays small. */
export const thumbs: Record<string, ComponentType> = {
  "bankai-transition": BankaiThumb,
  "malevolent-shrine": ShrineThumb,
  "infinite-void": VoidThumb,
  "mangekyou-sharingan": SharinganThumb,
  "rasengan-chidori-toggle": ToggleThumb,
  "enten-loader": EntenThumb,
  "shuriken-loader": ShurikenThumb,
  "scroll-loader": ScrollThumb,
  "comet-compare": CometThumb,
  "breathing-toggle": BreathingThumb,
  "yin-yang-toggle": YinYangThumb,
  "hunter-lanyard": LanyardThumb,
  "voice-command": VoiceThumb,
  "speed-lines": SpeedLinesThumb,
  "impact-frame": ImpactThumb,
  "kanji-stamp": StampThumb,
  "name-kanji": NameKanjiThumb,
  "aura-button": AuraThumb,
  "manga-panel": MangaThumb,
  "not-found": NotFoundThumb,
  "speech-bubble": BubbleThumb,
};
