import type { ComponentType } from "react";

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
  deps?: string[];
  usage?: string;
  /** Usage that follows the demo's transition switch. Overrides usage on the docs page and in the agent prompt. */
  usageFor?: (transition: boolean) => string;
  props?: Prop[];
  notes?: string[];
  credit?: string;
  /** What to say, shown to the user. */
  say?: string;
  /** Everything the recogniser might hear for it. */
  phrases?: string[];
}

function toggleUsage(comp: string, file: string, transition: boolean) {
  return `import { useEffect, useState } from "react";
import { ${comp}, type Theme } from "@/components/kami/${file}";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  ${transition
    ? `// Pass transition={false} to switch instantly, without the full-screen technique.
  return <${comp} theme={theme} onThemeChange={setTheme} />;`
    : `// Remove transition={false} to bring back the full-screen technique.
  return <${comp} theme={theme} onThemeChange={setTheme} transition={false} />;`}
}`;
}

export type TransitionComp = ComponentType<{
  open: boolean;
  speed?: number;
  onSwap?: () => void;
  onComplete?: () => void;
}>;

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
import { ${comp} } from "@/components/kami/${slug}";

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
    deps: ["motion"],
    say: "Bankai",
    phrases: ["bankai", "bunkai", "bonkai", "bankay", "bangkai", "van kai", "卍解"],
    usage: `import { useState } from "react";
import { BankaiTransition } from "@/components/kami/bankai-transition";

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
    deps: ["motion"],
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
    deps: ["motion"],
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
    deps: ["motion"],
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
    slug: "rasengan-chidori-toggle",
    name: "Rasengan / Chidori Toggle",
    jp: "螺旋丸・千鳥",
    category: "Inputs",
    description:
      "A light and dark mode switch that fights for it. In light mode the knob holds a Rasengan. Flip it and the knob slides across, morphing into Black Chidori, while black lightning floods the screen with darkness. Flip it back and the Rasengan bursts into light. The theme switches while the screen is covered.",
    deps: ["motion"],
    usage: toggleUsage("RasenganChidoriToggle", "rasengan-chidori-toggle", true),
    usageFor: (transition) => toggleUsage("RasenganChidoriToggle", "rasengan-chidori-toggle", transition),
    props: [
      { name: "theme", type: '"light" | "dark"', description: "The current theme. The knob shows a Rasengan on the left in light mode and Black Chidori on the right in dark mode." },
      { name: "onThemeChange", type: "(theme: Theme) => void", description: "Fires once, while the screen is fully covered. Apply the new theme here." },
      { name: "speed", type: "number", default: "1", description: "Playback multiplier. 2 is twice as fast." },
      { name: "transition", type: "boolean", default: "true", description: "Play the full-screen technique when switching. false switches the theme instantly; the button still animates." },
      { name: "rasenganColor", type: "string", default: '"#4cc9ff"', description: "Chakra colour of the Rasengan." },
      { name: "chidoriColor", type: "string", default: '"#9d4dff"', description: "Glow around the black lightning." },
      { name: "className", type: "string", description: "Extra classes for the switch." },
    ],
    notes: [
      "Respects prefers-reduced-motion: the knob slides and the theme switches with no full-screen overlay.",
      "Click anywhere or press Escape to skip. onThemeChange still fires exactly once.",
      "The burst starts from where the knob lands, wherever the switch sits on the page. It renders as role=\"switch\" with aria-checked.",
      "Rasengan, ChidoriOrb and ChidoriBolts are exported if you want the artwork on its own.",
    ],
    credit:
      "A fan tribute to Naruto's Rasengan and Sasuke's Black Chidori from Naruto by Masashi Kishimoto. The artwork is original. Not affiliated with the series or its owners.",
  },
  {
    slug: "enten-loader",
    name: "Enten Loader",
    jp: "淵天",
    category: "Feedback",
    description:
      "A loader built round a katana. The sword appears sheathed, its blade slides out partway with a glint and black aura flickers up around it, then three goldfish (red, black and calico) swim in circles round it while your page loads. When loading ends the blade snaps shut with a flash, the fish dart off and the cover fades.",
    deps: ["motion"],
    usage: `import { EntenLoader, Enten } from "@/components/kami/enten-loader";

// Covers the screen until the page's load event, then snaps shut.
export function App() {
  return (
    <>
      <EntenLoader />
      <Main />
    </>
  );
}

// Or drive it yourself, inline, swapping in content when it's ready.
export function Gallery({ items }: { items?: Item[] }) {
  return (
    <EntenLoader loading={!items} fullScreen={false}>
      {items && <Grid items={items} />}
    </EntenLoader>
  );
}

// The animated sword on its own, for a hero section or a 404 page.
export const Hero = () => <Enten className="h-96" />;`,
    props: [
      { name: "loading", type: "boolean", description: "Show the loader while true. Leave it out to wait for the page's load event." },
      { name: "fullScreen", type: "boolean", default: "true", description: "Cover the whole screen. false renders in place and swaps in children when done." },
      { name: "children", type: "ReactNode", description: "Content shown once loading ends, when fullScreen is false." },
      { name: "size", type: "number", default: "260", description: "Height of the artwork in px." },
      { name: "minDuration", type: "number", default: "1800", description: "The draw and the goldfish always play for at least this long (ms), so a fast load still shows the whole sequence. 0 ends as soon as loading does." },
      { name: "background", type: "string", default: '"#0b0a10"', description: "Full-screen backdrop. Match it to your page so the reveal is seamless." },
      { name: "label", type: "string", default: '"Loading"', description: "Shown under the sword and announced to screen readers." },
      { name: "className", type: "string", description: "Extra classes for the loader block." },
    ],
    notes: [
      "Enten is exported on its own: it plays the appear and draw, then the fish circle for as long as it's mounted. Pass closing to snap it shut.",
      "Mount the loader near the root, before your content. With no loading prop it checks document.readyState.",
      "Renders as role=\"status\" with a live label, so screen readers hear that something is loading.",
      "Respects prefers-reduced-motion: the sword shows drawn with the fish in place, nothing spins, and it fades out.",
    ],
    credit:
      "A fan tribute to Enten, Chihiro Rokuhira's sword from Kagurabachi by Takeru Hokazono. The artwork is original. Not affiliated with the series or its owners.",
  },
  {
    slug: "shuriken-loader",
    name: "Shuriken Loader",
    jp: "手裏剣",
    category: "Feedback",
    description:
      "A steel shuriken spins with speed trails while your page loads, then is thrown off screen as the cover fades away. By default it waits for the page's load event. Pass loading to control it yourself, or use it inline to swap in your content when the data arrives.",
    deps: ["motion"],
    usage: `import { ShurikenLoader } from "@/components/kami/shuriken-loader";

// Covers the screen until the page's load event, then throws itself away.
export function App() {
  return (
    <>
      <ShurikenLoader />
      <Main />
    </>
  );
}

// Or drive it yourself, inline, swapping in content when it's ready.
export function Profile({ user }: { user?: User }) {
  return (
    <ShurikenLoader loading={!user} fullScreen={false}>
      {user && <ProfileCard user={user} />}
    </ShurikenLoader>
  );
}`,
    props: [
      { name: "loading", type: "boolean", description: "Show the loader while true. Leave it out to wait for the page's load event." },
      { name: "fullScreen", type: "boolean", default: "true", description: "Cover the whole screen. false renders in place and swaps in children when done." },
      { name: "children", type: "ReactNode", description: "Content shown once loading ends, when fullScreen is false." },
      { name: "size", type: "number", default: "72", description: "Shuriken size in px." },
      { name: "spin", type: "number", default: "0.6", description: "Seconds per turn." },
      { name: "color", type: "string", default: '"#cfd6e0"', description: "Steel colour." },
      { name: "accent", type: "string", default: '"#e0245e"', description: "Cord wrapped round the centre ring." },
      { name: "background", type: "string", default: '"#0b0a10"', description: "Full-screen backdrop. Match it to your page so the reveal is seamless." },
      { name: "label", type: "string", default: '"Loading"', description: "Shown under the shuriken and announced to screen readers." },
      { name: "className", type: "string", description: "Extra classes for the spinner block." },
    ],
    notes: [
      "Mount it near the root, before your content. With no loading prop it checks document.readyState, so it disappears straight away if the page has already loaded.",
      "Renders as role=\"status\" with a live label, so screen readers hear that something is loading.",
      "Respects prefers-reduced-motion: the shuriken holds still and fades out instead of being thrown.",
      "Shuriken is exported if you want the artwork on its own. Its steel uses currentColor.",
    ],
  },
  {
    slug: "scroll-loader",
    name: "Scroll Loader",
    jp: "巻物",
    category: "Feedback",
    description:
      "A lazy-loading placeholder on a shinobi scroll. The red cord snaps, the scroll unrolls, and ink strokes are brushed on where your heading, text and image will be. When the data arrives the ink soaks in and your content wipes in from the right. If it fails, a 失敗 seal is stamped.",
    deps: ["motion"],
    usage: `import { ScrollLoader } from "@/components/kami/scroll-loader";

export function Post({ id }: { id: string }) {
  const { data, error, isLoading } = usePost(id);

  return (
    <ScrollLoader loading={isLoading} error={!!error} image lines={4}>
      <Article post={data} />
    </ScrollLoader>
  );
}`,
    props: [
      { name: "loading", type: "boolean", description: "Shows the scroll while true. When it turns false, the content wipes in." },
      { name: "error", type: "boolean", default: "false", description: "Stops the brush and stamps the failed seal." },
      { name: "children", type: "ReactNode", description: "The content to reveal." },
      { name: "lines", type: "number", default: "4", description: "Number of text-line strokes. Match it to your content so nothing jumps." },
      { name: "image", type: "boolean", default: "false", description: "Adds an ink-wash block for an image above the text." },
      { name: "label", type: "string", default: '"読込中"', description: "Vertical gold label on the scroll." },
      { name: "errorLabel", type: "string", default: '"失敗"', description: "Seal text on error." },
      { name: "paper", type: "string", default: "washi / indigo", description: "Paper colour. Defaults to light-dark(), so it follows your site's color-scheme." },
      { name: "ink", type: "string", default: "sumi / cream", description: "Ink colour, also light-dark() by default." },
      { name: "className", type: "string", description: "Classes for the wrapper. Give it a width." },
    ],
    notes: [
      "Sets aria-busy while loading, and announces loading and failure to screen readers.",
      "The dry-brush texture is an SVG filter, so there are no image files.",
      "Respects prefers-reduced-motion: the scroll appears already open with still strokes, and the content fades in.",
      "Paper and ink follow CSS color-scheme. Set color-scheme on <html> for dark mode, or pass paper and ink.",
    ],
  },
  {
    slug: "comet-compare",
    name: "Comet Compare",
    jp: "彗星",
    category: "Media",
    description:
      "A before/after comparison slider under a twilight sky. A beam of light divides two worlds, with a lens flare where it meets the horizon. Overhead, a comet trail splits in two among twinkling stars and the odd shooting star. Drag, click or use the arrow keys to compare.",
    deps: ["motion"],
    usage: `import { CometCompare } from "@/components/kami/comet-compare";

export function Redesign() {
  return (
    <CometCompare
      before={<img src="/old.png" alt="Old design" />}
      after={<img src="/new.png" alt="New design" />}
      beforeLabel="Before"
      afterLabel="After"
      className="aspect-video w-full"
    />
  );
}`,
    props: [
      { name: "before", type: "ReactNode", description: "Left side, such as an <img>. It's sized to fill the frame, and images are cropped to cover." },
      { name: "after", type: "ReactNode", description: "Right side." },
      { name: "beforeLabel / afterLabel", type: "string", description: "Corner chips. Each fades out when its side gets too narrow to read." },
      { name: "initial", type: "number", default: "50", description: "Starting divider position, in percent." },
      { name: "horizon", type: "number", default: "72", description: "Horizon height in percent from the top. The lens flare sits here, so match it to your images." },
      { name: "sky", type: "boolean", default: "true", description: "Draw the comet, stars and shooting stars. Turn it off for screenshots without a sky." },
      { name: "label", type: "string", default: '"Comparison divider"', description: "Accessible name for the slider." },
      { name: "className", type: "string", description: "Classes for the frame. Give it a size or an aspect ratio." },
    ],
    notes: [
      "A real slider for assistive tech: role=slider with its value, arrow keys (Shift for bigger steps), Home and End.",
      "Click anywhere to jump, or drag. It works with mouse, touch and pen.",
      "The sky is screen-blended, so it only adds light and never darkens your images.",
      "Respects prefers-reduced-motion: stars, comet and flare stay still, and there are no shooting stars.",
    ],
    credit:
      "Inspired by the twilight skies of Makoto Shinkai's Your Name. The demo scenes and comet artwork are original. Not affiliated with the film or its owners.",
  },
  {
    slug: "breathing-toggle",
    name: "Breathing Toggle",
    jp: "日月の呼吸",
    category: "Inputs",
    description:
      "A light and dark mode button in two breathing styles. In light mode it's a sun inside a ring of red flame. Switch to dark and Moon Breathing slashes the screen with crescent sword trails strewn with tiny moons, then night floods out. Switch back and a circle of fire is danced around the screen and bursts into daylight.",
    deps: ["motion"],
    usage: toggleUsage("BreathingToggle", "breathing-toggle", true),
    usageFor: (transition) => toggleUsage("BreathingToggle", "breathing-toggle", transition),
    props: [
      { name: "theme", type: '"light" | "dark"', description: "The current theme. Light shows the sun in a ring of red flame; dark shows the moon under dark flames." },
      { name: "onThemeChange", type: "(theme: Theme) => void", description: "Fires once, while the screen is fully covered. Apply the new theme here." },
      { name: "speed", type: "number", default: "1", description: "Playback multiplier. 2 is twice as fast." },
      { name: "transition", type: "boolean", default: "true", description: "Play the full-screen technique when switching. false switches the theme instantly; the button still animates." },
      { name: "className", type: "string", description: "Extra classes for the button." },
    ],
    notes: [
      "The icon turns into the target form the moment you click, while the technique plays.",
      "Respects prefers-reduced-motion: the theme switches instantly, and the flames hold still.",
      "Click anywhere or press Escape to skip. onThemeChange still fires exactly once.",
      "SunEmblem, MoonEmblem and FlameRing are exported if you want the artwork on its own.",
    ],
    credit:
      "A fan tribute to Sun Breathing (Hinokami Kagura) and Moon Breathing from Demon Slayer by Koyoharu Gotouge. The artwork is original. Not affiliated with the series or its owners.",
  },
  {
    slug: "yin-yang-toggle",
    name: "Yin Yang Toggle",
    jp: "陰陽",
    category: "Inputs",
    description:
      "A light and dark mode button drawn as a yin-yang of two coiled dragons inside a ring of curling flame. Each switch turns it half a revolution. With the transition on, the symbol spins out of the button until it fills the screen, then the new theme floods in from the centre under a 陰 or 陽.",
    deps: ["motion"],
    usage: toggleUsage("YinYangToggle", "yin-yang-toggle", true),
    usageFor: (transition) => toggleUsage("YinYangToggle", "yin-yang-toggle", transition),
    props: [
      { name: "theme", type: '"light" | "dark"', description: "The current theme. The symbol turns half a revolution each time it changes." },
      { name: "onThemeChange", type: "(theme: Theme) => void", description: "Fires once, while the screen is fully covered. Apply the new theme here." },
      { name: "speed", type: "number", default: "1", description: "Playback multiplier. 2 is twice as fast." },
      { name: "transition", type: "boolean", default: "true", description: "Play the full-screen technique when switching. false switches the theme instantly; the button still turns." },
      { name: "darkColor", type: "string", default: '"#0b0a10"', description: "Yin: the dark half, and the screen colour when switching to dark." },
      { name: "lightColor", type: "string", default: '"#f6f1e6"', description: "Yang: the light half, and the screen colour when switching to light." },
      { name: "className", type: "string", description: "Extra classes for the button." },
    ],
    notes: [
      "Set darkColor and lightColor to your page backgrounds so the flood lands on exactly the colour your theme shows.",
      "Respects prefers-reduced-motion: the theme switches instantly and the symbol doesn't spin.",
      "Click anywhere or press Escape to skip. onThemeChange still fires exactly once.",
      "It renders as role=\"switch\" with aria-checked. YinYang is exported if you want the artwork on its own.",
    ],
  },
  {
    slug: "hunter-lanyard",
    name: "Hunter Lanyard",
    jp: "ハンター証",
    category: "Media",
    description:
      "Your own Hunter License on a lanyard. A silver card with your photo (or an emblem), your name, title and license number, plus a line of Hunter-style script, hangs from a woven strap. Drag it, throw it and watch it swing on a stretchy rope, with a holographic sheen that slides as it turns. Click to flip it over to the back.",
    deps: ["motion"],
    usage: `import { HunterLanyard } from "@/components/kami/hunter-lanyard";

export function AboutMe() {
  return (
    <HunterLanyard
      name="Alex"
      title="Frontend Hunter"
      license="No. 405"
      photo="/me.jpg"
    />
  );
}`,
    props: [
      { name: "name", type: "string", description: "Shown large on the front and back, plus a line of Hunter-style script on the front." },
      { name: "title", type: "string", default: '"Hunter"', description: "Your role." },
      { name: "license", type: "string", default: '"No. 287"', description: "License number." },
      { name: "photo", type: "string", description: "Image URL shown in the front window and in a circle on the back. Without it, the emblem is shown." },
      { name: "strapText", type: "string", default: '"HUNTER ✦ LICENSE ✦ "', description: "Text woven along the strap, repeated." },
      { name: "strapColor", type: "string", default: '"#b3202a"', description: "Ribbon colour." },
      { name: "accent", type: "string", default: '"#d62828"', description: "Diamond and license-number colour." },
      { name: "width", type: "number", default: "240", description: "Card width in px. The height keeps the card's proportions." },
      { name: "length", type: "number", default: "200", description: "Strap length in px." },
      { name: "height", type: "number", description: "Height of the area the card swings in. Defaults to enough room for the card and its bounce." },
      { name: "className", type: "string", description: "Classes for the area. It fills the available width." },
    ],
    notes: [
      "Real physics without a 3D engine: a stretchy rope with gravity and air drag, simulated on motion values so React doesn't re-render each frame.",
      "The simulation sleeps once the card comes to rest.",
      "With a mouse, the card leans toward the pointer and a glare follows it. It squashes slightly while pressed.",
      "Keyboard accessible: focus the card, press Enter or Space to flip, and use the arrow keys to give it a swing. Its label reads out your name, title and license.",
      "The Hunter-style script is an original cipher: each letter always maps to the same glyph, but it isn't the series' alphabet. The emblem is original too.",
      "Respects prefers-reduced-motion: no swing-in on load, heavy damping, and an instant flip.",
    ],
    credit:
      "Inspired by the Hunter License from Hunter × Hunter by Yoshihiro Togashi, and by the Lanyard component from React Bits. The emblem, script and artwork are original. Not affiliated with the series or its owners.",
  },
  {
    slug: "voice-command",
    name: "Voice Command",
    jp: "詠唱",
    category: "Utilities",
    description:
      "Call your attacks out loud. A tiny hook around the browser's built-in speech recognition that fires an action when a phrase is heard. Say \"Bankai\" and the Bankai Transition plays. No dependencies.",
    deps: [],
    usage: `import { useState } from "react";
import { useVoiceCommands } from "@/components/kami/voice-command";
import { BankaiTransition } from "@/components/kami/bankai-transition";
import { InfiniteVoid } from "@/components/kami/infinite-void";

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
  {
    slug: "speed-lines",
    name: "Speed Lines",
    jp: "集中線",
    category: "Backgrounds",
    description:
      "Manga focus lines behind any content. Thin ink wedges converge on a point and rush inward on hover, while the page scrolls, or all the time. While active they're redrawn every few frames, so they boil like hand-drawn animation.",
    deps: ["motion"],
    usage: `import { SpeedLines } from "@/components/kami/speed-lines";

export function Hero() {
  return (
    <SpeedLines trigger="hover" className="grid h-96 place-items-center text-neutral-400">
      <h1 className="text-6xl font-black text-black">Final form.</h1>
    </SpeedLines>
  );
}`,
    props: [
      { name: "trigger", type: '"hover" | "scroll" | "always"', default: '"hover"', description: "When the lines rush in. Scroll mode reacts while the page is moving." },
      { name: "intensity", type: "number", default: "0.7", description: "How close the lines reach the focus point when active, from 0 to 1." },
      { name: "count", type: "number", default: "120", description: "Number of lines." },
      { name: "color", type: "string", default: '"currentColor"', description: "Line colour. By default it follows the text colour set by className." },
      { name: "focus", type: "{ x: number; y: number }", default: "{ x: 50, y: 50 }", description: "Focus point, in percent of the box." },
      { name: "boil", type: "boolean", default: "true", description: "Redraw the lines while active." },
      { name: "className", type: "string", description: "Classes for the wrapper. Give it a size." },
    ],
    notes: [
      "Lines are drawn as one SVG path sized to the box, so they stay sharp at any size.",
      "Respects prefers-reduced-motion: the lines still move in and out, but don't boil.",
      "Lines are generated after mount, so server rendering doesn't hit a hydration mismatch.",
    ],
  },
  {
    slug: "impact-frame",
    name: "Impact Frame",
    jp: "衝撃",
    category: "Effects",
    description:
      "The anime impact frame, for big moments. The screen inverts, cuts to a frame of ink focus lines, inverts again and shakes, and a sound effect slams onto the screen. It's all over in about 0.6 seconds.",
    deps: ["motion"],
    say: "Impact",
    phrases: ["impact", "衝撃"],
    usage: `import { useState } from "react";
import { ImpactFrame } from "@/components/kami/impact-frame";

export function LaunchButton() {
  const [hit, setHit] = useState(false);
  return (
    <>
      <button onClick={() => setHit(true)}>Launch</button>
      <ImpactFrame open={hit} text="ドン!!" onComplete={() => setHit(false)} />
    </>
  );
}`,
    props: [
      { name: "open", type: "boolean", description: "Plays the frame when it becomes true. Set it back to false in onComplete." },
      { name: "onComplete", type: "() => void", description: "Fires once the frame has faded out." },
      { name: "text", type: "string", default: '"ドン!!"', description: 'Sound effect slammed onto the screen. Pass "" for none.' },
      { name: "shake", type: "number", default: "14", description: "Screen shake strength in px. 0 turns it off." },
      { name: "speed", type: "number", default: "1", description: "Playback multiplier. 2 is twice as fast." },
      { name: "accent", type: "string", default: '"#ff3d7f"', description: "Glow around the text." },
    ],
    notes: [
      "Flashes exactly three times, within the WCAG limit of three flashes per second.",
      "Respects prefers-reduced-motion: no flashes or shake, only the text.",
      "Doesn't block clicks, and is hidden from screen readers because it's pure decoration.",
      "The inverted frames use backdrop-filter, so they invert your real page, not a screenshot.",
    ],
  },
  {
    slug: "kanji-stamp",
    name: "Kanji Stamp",
    jp: "判子",
    category: "Text",
    description:
      "An episode-title card. A red hanko seal thuds onto the page with rough, speckled ink, the page jolts, and the title wipes in beside it. Use it for section headings, chapter titles or a signature.",
    deps: ["motion"],
    usage: `import { KanjiStamp } from "@/components/kami/kanji-stamp";

export function SectionTitle() {
  return (
    <KanjiStamp kanji="神" label="第一話 · Episode 1">
      The Shadow Awakens
    </KanjiStamp>
  );
}`,
    props: [
      { name: "kanji", type: "string", description: "Text on the seal. Four characters wrap into a 2×2 block, like a real hanko." },
      { name: "children", type: "ReactNode", description: "Title revealed beside the seal." },
      { name: "label", type: "ReactNode", description: "Small line above the title." },
      { name: "color", type: "string", default: '"#d62828"', description: "Ink colour." },
      { name: "rotate", type: "number", default: "-8", description: "Final tilt of the seal in degrees." },
      { name: "trigger", type: '"inView" | "mount"', default: '"inView"', description: "Stamp when scrolled into view, or straight away." },
      { name: "delay", type: "number", default: "0", description: "Delay before stamping, in seconds." },
      { name: "className", type: "string", description: "Classes for the wrapper." },
    ],
    notes: [
      "The ink texture is an SVG filter (noise for rough edges and speckles), so there are no image files.",
      "Respects prefers-reduced-motion: the stamp and title appear without animating.",
      "Filter IDs come from useId, so many stamps can share a page.",
    ],
  },
  {
    slug: "name-kanji",
    name: "Name Kanji",
    jp: "当て字",
    category: "Text",
    description:
      "A name written in kanji from approximate sounds, styled as ink with an outline, stacked shadows or a glow. Design the look in the editor on the Kami UI docs page; the installed component is just the styled text, one inline element you place where your name goes.",
    usage: `import { NameKanji } from "@/components/kami/name-kanji";

export function MyName() {
  return <NameKanji name="Shreyash" kanjiStyle={{ shadow: "#ff7a00", blur: 12 }} />;
}`,
    props: [
      { name: "name", type: "string", description: "A name in Latin letters. It is written in kanji by sound. Renders nothing if no kanji come out." },
      { name: "kanjiStyle", type: "Partial<KanjiStyle>", description: "The look: color, stroke, strokeWidth, shadow, shadowX, shadowY, blur, depth, size, font, vertical. Anything left out uses DEFAULT_STYLE." },
      { name: "className", type: "string", description: "Classes for the text element, which is inline-block." },
    ],
    notes: [
      "The installed component renders only the kanji text, one span. It adds no name field, controls, katakana or meanings: do not build those unless the user asks. The editor on the docs page is for designing the look; copy its Usage code.",
      "If you do want the katakana or the meaning of each character, toKanji(name) is exported and returns [{ kanji, kana, meaning, romaji }].",
      "The generator estimates pronunciation from the Latin spelling and uses the same character mapping for the same input.",
      "A single reading can have multiple kanji spellings. For example, Kami UI's logo uses 神 for kami (deity), while the creative mapping gives 華美. Use a dictionary or the name owner's spelling when accuracy matters.",
      "Depth stacks shadow layers along the X/Y offset. Set depth to 1, offset to 0 and add blur for a glow.",
      "Plain CSS text-shadow and -webkit-text-stroke, so there are no dependencies.",
    ],
  },
  {
    slug: "aura-button",
    name: "Aura Button",
    jp: "霊圧",
    category: "Inputs",
    description:
      "A Shadow Monarch hold-to-activate button. Hover it and a purple shadow aura stirs: warped smoke rises off the button and embers drift up. Hold it and the aura surges, the glow deepens and the button trembles. When it's full, a shockwave bursts out, ARISE flashes above, and your action fires. Let go early and the aura drains away.",
    deps: ["motion"],
    usage: `import { AuraButton } from "@/components/kami/aura-button";

export function DeleteAccount() {
  return (
    <AuraButton color="#ff2a3d" holdMs={1500} onCharge={() => deleteAccount()}>
      Hold to delete
    </AuraButton>
  );
}`,
    props: [
      { name: "onCharge", type: "() => void", description: "Fires when the aura is fully charged." },
      { name: "holdMs", type: "number", default: "1200", description: "How long to hold, in ms." },
      { name: "color", type: "string", default: '"#9b4dff"', description: "Aura colour, as a 6-digit hex." },
      { name: "cry", type: "string", default: '"ARISE"', description: 'Word that flashes above the button on release. Pass "" for none.' },
      { name: "children", type: "ReactNode", description: "Button label." },
      { name: "...rest", type: "button props", description: "Any other button attribute, such as disabled or aria-label. className styles the button." },
    ],
    notes: [
      "Works with mouse, touch and keyboard: hold Space or Enter.",
      "Good for destructive actions: a hold can't be triggered by an accidental click.",
      "Screen readers hear \"Press and hold to activate\" as the button's description.",
      "Charge runs on motion values, so holding the button doesn't re-render React every frame.",
      "Respects prefers-reduced-motion: no trembling, drifting embers or moving smoke, but the aura and charge still build.",
      "The aura also appears on keyboard focus, not just hover.",
      "The smoke is an SVG noise filter, so there are no image files.",
    ],
    credit: "Inspired by Sung Jin-Woo's shadow aura from Solo Leveling by Chugong. Not affiliated with the series or its owners.",
  },
  {
    slug: "manga-panel",
    name: "Manga Panel",
    jp: "コマ",
    category: "Layout",
    description:
      "Show off your portfolio as a manga page. Panels with slanted gutters, inked borders and screentone shading appear as you scroll. Each one can hold a screenshot, a narration box, a speech bubble and a big sound effect. Hover a panel and it comes alive in colour with speed lines.",
    deps: ["motion"],
    usage: `import { MangaPanels } from "@/components/kami/manga-panel";

export function Portfolio() {
  return (
    <MangaPanels
      rows={[
        [
          { title: "Chapter 1: Kami UI", image: "/kami.png", sfx: "ドン", grow: 2,
            caption: "Anime components for React.", tags: ["React", "motion"], href: "/kami" },
          { title: "The hero", image: "/me.jpg", bubble: "I build loud UIs." },
        ],
        [
          { title: "Arc 2: Realtime chat", image: "/chat.png", tags: ["Go", "Redis"] },
          { title: "To be continued…", bubble: "Hire me!", href: "mailto:me@example.com" },
        ],
      ]}
    />
  );
}`,
    props: [
      { name: "rows", type: "MangaPanel[][]", description: "One array per row, read left to right, top to bottom." },
      { name: "slant", type: "number", default: "28", description: "How far the gutters lean, in px. 0 gives straight gutters." },
      { name: "gap", type: "number", default: "14", description: "Gutter width in px." },
      { name: "rowHeight", type: "number", default: "300", description: "Row height in px on screens wider than 640px." },
      { name: "accent", type: "string", default: '"#ff3d7f"', description: "Panel border colour on hover and keyboard focus." },
      { name: "className", type: "string", description: "Extra classes for the page." },
      { name: "→ title", type: "string", description: "Narration box at the top of the panel." },
      { name: "→ image / alt", type: "string", description: "Panel artwork. Greyscale until hovered." },
      { name: "→ caption", type: "ReactNode", description: "Narration box at the bottom." },
      { name: "→ bubble", type: "string", description: "Speech bubble in the middle." },
      { name: "→ sfx", type: "string", description: 'Big sound effect, like "ドン" or "BOOM".' },
      { name: "→ tags", type: "string[]", description: "Small chips under the caption." },
      { name: "→ href", type: "string", description: "Makes the whole panel a link." },
      { name: "→ grow", type: "number", default: "1", description: "Width relative to the other panels in the row." },
    ],
    notes: [
      "Neighbouring gutters lean the same way, so they stay parallel and exactly gap wide. The lean flips every row.",
      "On phones, panels stack in one column with straight edges.",
      "Respects prefers-reduced-motion: panels appear without the scroll reveal.",
      "Linked panels get a coloured border on keyboard focus, and decorative layers are hidden from screen readers.",
    ],
  },
  {
    slug: "not-found",
    name: "Not Found",
    jp: "神隠し",
    category: "Pages",
    description:
      "An anime 404 page. The page has been spirited away: a torii gate stands against a full moon in the zero, foxfire drifts and sakura petals fall.",
    deps: ["motion"],
    usage: `// Next.js: save as app/not-found.tsx. Elsewhere, render it from your router's catch-all route.
import { NotFound } from "@/components/kami/not-found";

export default function Page() {
  return <NotFound homeHref="/" />;
}`,
    props: [
      { name: "code", type: "string", default: '"404"', description: 'Big error code. A "0" in it is drawn as the moon.' },
      { name: "title", type: "string", default: '"This page was spirited away"', description: "Heading." },
      { name: "message", type: "string", description: "Text under the heading." },
      { name: "kanji", type: "string", default: '"神隠し"', description: "Vertical kanji down the side." },
      { name: "homeHref", type: "string", default: '"/"', description: "Where the main button goes." },
      { name: "homeLabel", type: "string", default: '"Return home"', description: "Main button text." },
      { name: "children", type: "ReactNode", description: "Extra links or buttons next to the main one." },
      { name: "fullScreen", type: "boolean", default: "true", description: "Fill the screen. false renders a card that fits its parent." },
      { name: "accent", type: "string", default: '"#e5484d"', description: "Torii, button and kanji colour." },
      { name: "className", type: "string", description: "Classes for the wrapper." },
    ],
    notes: [
      "The component only draws the page. Sending an HTTP 404 status is up to your framework or host.",
      "Respects prefers-reduced-motion: the scene stays still and petals are hidden.",
      "The scene is decorative and hidden from screen readers, which hear the error code, heading and message.",
    ],
  },
  {
    slug: "speech-bubble",
    name: "Speech Bubble",
    jp: "吹き出し",
    category: "Text",
    description:
      "Manga speech bubbles that pop in and type out their line. Choose a smooth speech oval, a cloudy thought bubble or a spiky shout. The outline is drawn to fit the text, so any length works.",
    deps: ["motion"],
    usage: `import { SpeechBubble } from "@/components/kami/speech-bubble";

export function Greeting() {
  return (
    <div className="flex gap-12 p-8">
      <SpeechBubble>Welcome to my portfolio.</SpeechBubble>
      <SpeechBubble variant="thought" tail="right">Hire me, maybe?</SpeechBubble>
      <SpeechBubble variant="shout">Let's go!!</SpeechBubble>
    </div>
  );
}`,
    props: [
      { name: "children", type: "string", description: "The line. It's typed out one character at a time." },
      { name: "variant", type: '"speech" | "thought" | "shout"', default: '"speech"', description: "Oval, cloud or spiky burst." },
      { name: "tail", type: '"left" | "right" | "none"', default: '"left"', description: "Which way the tail points below the bubble." },
      { name: "cps", type: "number", default: "30", description: "Typing speed in characters per second." },
      { name: "trigger", type: '"inView" | "mount"', default: '"inView"', description: "Start when scrolled into view, or straight away." },
      { name: "fill", type: "string", default: '"#fff"', description: "Bubble fill." },
      { name: "ink", type: "string", default: '"#000"', description: "Outline and text colour." },
      { name: "className", type: "string", description: "Classes for the bubble. It's max-w-xs by default." },
    ],
    notes: [
      "The outline is drawn outside the text box, so leave some room around the bubble (about 2rem).",
      "The bubble never resizes while typing: untyped characters keep their space invisibly.",
      "Screen readers read the whole line straight away.",
      "Respects prefers-reduced-motion: the full line appears at once.",
    ],
  },
];

// Lead with what people keep on a real site; the full-screen cinematics go last as opt-in extras.
const LEAD = ["comet-compare", "manga-panel", "hunter-lanyard", "kanji-stamp"];
const CINEMATIC = new Set(["bankai-transition", "malevolent-shrine", "infinite-void", "mangekyou-sharingan", "impact-frame"]);
const rank = (e: Entry) => (LEAD.includes(e.slug) ? LEAD.indexOf(e.slug) : CINEMATIC.has(e.slug) ? 99 : 50);
entries.sort((a, b) => rank(a) - rank(b));
