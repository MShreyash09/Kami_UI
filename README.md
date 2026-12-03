# 神 KAMI UI

**Anime-inspired React components with a final form.**

<img width="1918" height="875" alt="image" src="https://github.com/user-attachments/assets/aeb61054-8160-417c-87fa-d7970b1dc32a" />


Kami UI is a free, open-source collection of animated React components inspired by anime: transformations, domain expansions and eye awakenings. Each component is one file you install with the shadcn CLI and own outright. You can even trigger them with your voice.

## Components

| Component | Category | Voice phrase | What it does |
|---|---|---|---|
| **Bankai Transition** 卍解 | Transitions | "Bankai" | The callout mirrors itself away, a blade spins with shockwaves, a kanji flashes, and a slash whites out the screen. |
| **Malevolent Shrine** 伏魔御厨子 | Domain Expansions | "Domain Expansion: Malevolent Shrine" | A blood sky floods up, a horned shrine rises, a barrage of slashes shakes the screen, and the screen is cut in two. |
| **Infinite Void** 無量空処 | Domain Expansions | "Domain Expansion: Infinite Void" | The void tears open from a point, stars warp past a crystalline eye, and information overload whites everything out. |
| **Mangekyō Sharingan** 万華鏡写輪眼 | Dōjutsu | "Mangekyō Sharingan" | An eye opens, its tomoe spin into a pinwheel, the camera dives into the pupil, and crow feathers scatter. |
| **Rasengan / Chidori Toggle** 螺旋丸・千鳥 | Inputs | — | A light/dark switch whose knob morphs between a Rasengan (light) and Black Chidori (dark), with a full-screen burst each way. |
| **Manga Panel** コマ | Layout | — | Your portfolio as a manga page: slanted panels with screentone, speech bubbles and sound effects, revealed on scroll. |
| **Speed Lines** 集中線 | Backgrounds | — | Manga focus lines that rush in and boil on hover, scroll or always. |
| **Impact Frame** 衝撃 | Effects | "Impact" | The screen inverts, cuts to ink focus lines and shakes, and a sound effect slams in. |
| **Kanji Stamp** 判子 | Text | — | A hanko seal thuds onto the page and an episode title wipes in beside it. |
| **Name Kanji** 当て字 | Text | — | A name written in kanji from approximate sounds, as styled text (ink, outline, shadows, glow). Design the look in the editor on the docs page; the installed component is just the text. |
| **Aura Button** 霊圧 | Inputs | — | A Shadow Monarch button: purple shadow smoke on hover, surges while held, bursts with "ARISE" when full. |
| **Speech Bubble** 吹き出し | Text | — | Speech, thought and shout bubbles that pop in and type their line. |
| **Enten Loader** 淵天 | Feedback | — | A katana is drawn partway and three goldfish circle it while the page loads, then it snaps shut and the fish dart off. |
| **Shuriken Loader** 手裏剣 | Feedback | — | A steel shuriken spins until the page loads, then is thrown off screen as the cover fades. |
| **Scroll Loader** 巻物 | Feedback | — | A lazy-loading skeleton: a shinobi scroll unrolls, ink is brushed where content will go, and the content wipes in. |
| **Comet Compare** 彗星 | Media | — | A before/after slider: a beam of light divides two images while a comet splits across the twilight sky. |
| **Breathing Toggle** 日月の呼吸 | Inputs | — | A light/dark button: a sun in a ring of red flame bursts into daylight, Moon Breathing slashes the screen into night. |
| **Yin Yang Toggle** 陰陽 | Inputs | — | A light/dark button: a yin-yang of two dragons spins out to fill the screen and floods it with the new theme. |
| **Hunter Lanyard** ハンター証 | Media | — | A Hunter License on a stretchy lanyard: drag, throw and flip it, with your name in Hunter-style script. |
| **Not Found** 神隠し | Pages | — | An anime 404 page: a torii gate against a full moon, drifting foxfire and falling sakura. |
| **Voice Command** 詠唱 | Utilities | — | `useVoiceCommands`: call your attacks out loud to trigger any component. No dependencies. |


## Install

Every component is a shadcn registry item. In a project with [shadcn/ui](https://ui.shadcn.com) and Tailwind CSS set up:

```bash
npx shadcn@latest add https://www.kamiui.me/r/bankai-transition.json
```

Swap in `malevolent-shrine`, `infinite-void`, `mangekyou-sharingan`, `rasengan-chidori-toggle`, `manga-panel`, `speed-lines`, `impact-frame`, `kanji-stamp`, `name-kanji`, `aura-button`, `speech-bubble`, `enten-loader`, `shuriken-loader`, `scroll-loader`, `comet-compare`, `breathing-toggle`, `yin-yang-toggle`, `hunter-lanyard`, `not-found` or `voice-command`. The file lands in `components/kami/`.

**Manual install:** run `npm i motion`, then copy the file from [`src/registry/`](src/registry) into your project. `voice-command` needs no packages.

## Make your own: Kami MCP

Don't like a design? Ask your own AI agent to build a custom component in the Kami style. The Kami MCP gives it the style guide and every component's source; your agent does the creating, so you can attach reference images and describe it step by step.

**Claude Code**

```bash
claude mcp add --transport http kami https://www.kamiui.me/api/mcp
```

**Cursor** (`.cursor/mcp.json`) or **VS Code** (`.vscode/mcp.json`, use `"servers"` instead of `"mcpServers"`):

```json
{ "mcpServers": { "kami": { "url": "https://www.kamiui.me/api/mcp" } } }
```

Then run the `create_kami_component` prompt (in Claude Code: `/mcp__kami__create_kami_component`), or just ask: *"Using Kami, make a progress bar shaped like a katana that…"* and attach your references.

| Tool | What it does |
|---|---|
| `list_components` | Every component with a description. |
| `get_component` | One component's full source and install command. |
| `get_style_guide` | Kami's design, code and accessibility rules. |
| `submit_component` | A pre-filled GitHub issue to submit your component for listing. Optionally carries a name to credit, social links and where you use it, only if you agree to share them. |

**Get it listed:** say you'd like to submit it, and your agent opens a pre-filled [submission issue](../../issues/new?template=component-submission.yml). Add a screen recording; every submission is reviewed first. Share the recording with **#kamiui** too.

**Get featured:** approved components can appear on the site's [Featured](https://www.kamiui.me/#/featured) page. Your name, social links and the site where you use it are all optional, shown only if you tick the feature box in the form, and removed if you ask. Your agent will ask you before including any of them.

**Only want to browse and install?** Kami is a shadcn registry, so shadcn's own MCP (`npx shadcn@latest mcp init`) works with it. Add this to your `components.json`:

```json
{ "registries": { "@kami": "https://www.kamiui.me/r/{name}.json" } }
```

## Usage

All transitions share one API. Set `open` to start, swap your content in `onSwap` while the screen is covered, and reset `open` in `onComplete`.

```tsx
import { useState } from "react";
import { BankaiTransition } from "@/components/kami/bankai-transition";

export function FlipButton() {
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
}
```

| Prop | Type | Description |
|---|---|---|
| `open` | `boolean` | Starts the sequence when it becomes true. |
| `onSwap` | `() => void` | Fires once, while the screen is fully covered. |
| `onComplete` | `() => void` | Fires after the overlay is gone. |
| `callout`, `sigil`, `sigilLabel` | `string` | The text shown, such as the release command and the kanji with its English name. |
| `emblem` | `ReactNode` | Replaces the centrepiece artwork. |
| `audioSrc` | `string` | Optional sound file. None is bundled; bring your own. |
| `speed` | `number` | Playback multiplier. `2` is twice as fast. |
| `accent`, `secondary` | `string` | Theme colours. |

The docs site has the full props for each component.

### Voice commands

```tsx
import { useVoiceCommands } from "@/components/kami/voice-command";

const voice = useVoiceCommands([
  { phrases: ["bankai", "bunkai", "ban kai"], action: () => setActive("bankai") },
  { phrases: ["infinite void", "unlimited void"], action: () => setActive("void") },
]);

<button onClick={voice.toggle}>{voice.listening ? "Listening…" : "Start chanting"}</button>;
```

It uses the browser's Web Speech API, which works in Chrome, Edge and Safari but not Firefox. Check `voice.supported` and offer buttons as a fallback. Chrome and Edge send the audio to their speech service to transcribe it, so tell your users before turning the mic on.

## Accessibility

- **Reduced motion:** if the user's system asks for reduced motion, every transition becomes a short fade. It still calls `onSwap` and `onComplete`.
- **Skipping:** click anywhere or press Escape to skip. `onSwap` still fires exactly once.
- **While playing:** page scroll is locked, and screen readers hear what is happening.
- **Rendering:** overlays render into `<body>`, so a parent with a transform or filter can't trap them.

## Development

```bash
npm install
npm run dev       # docs site at http://localhost:5173
npm run build     # generates public/r/*.json, type-checks and builds the site
```

```
src/registry/        one file per component (this is what users install)
src/site/catalog.tsx docs content: description, props, demo and voice phrases
scripts/             builds the shadcn registry JSON from src/registry
api/mcp.ts           the Kami MCP server (a Vercel function at /api/mcp)
```

**Adding a component:**
1. Create `src/registry/<name>.tsx`.
2. Add an entry to `src/site/catalog.tsx`.
3. Run `npm run build`.

**Listing a submission** (issues labelled `kami-submission`): review the code, then follow the steps above and add a `credit` line naming the author.

To make it castable by voice, give its entry `Comp`, `say` and `phrases`.

## Credits

Kami UI is an unofficial fan tribute. The components are inspired by:

- **Bleach** by Tite Kubo: Shinji Hirako's Bankai, Sakanade
- **Jujutsu Kaisen** by Gege Akutami: Ryomen Sukuna's Malevolent Shrine and Satoru Gojo's Unlimited Void
- **Your Name** by Makoto Shinkai: the twilight comet sky
- **Demon Slayer** by Koyoharu Gotouge: Sun Breathing (Hinokami Kagura) and Moon Breathing
- **Solo Leveling** by Chugong: Sung Jin-Woo's shadow aura
- **Hunter × Hunter** by Yoshihiro Togashi: the Hunter License
- **Naruto** by Masashi Kishimoto: the Mangekyō Sharingan, the Rasengan and Black Chidori
- **Kagurabachi** by Takeru Hokazono: Chihiro Rokuhira's sword Enten and its goldfish

All artwork in this repo is original SVG, and no audio, images or footage from these series are included. Kami UI is not affiliated with or endorsed by the creators, publishers or studios. Character names, techniques and series titles belong to their respective owners.

## License

[MIT](LICENSE) © 2026 Shreyash Mandlapure. The license covers the code and original artwork in this repo, not the trademarks of the series named above.
