import { startTransition, useEffect, useRef, useState } from "react";
import { entries, type Entry } from "./catalog";
import { CopyCommand } from "./ui";
import { MicIcon, toggleVoice } from "./VoiceDock";
import { Header } from "./Layout";
import { Footer } from "./Footer";
import { AgentContext } from "./AgentContext";
import { McpSection } from "./McpSection";

// Thumbnails are a separate chunk, so the page text and header paint before any artwork code arrives.
const thumbsReady = import("./thumbs").then((m) => m.thumbs);
type Thumbs = Awaited<typeof thumbsReady>;

function useThumbs() {
  const [t, setT] = useState<Thumbs>();
  useEffect(() => void thumbsReady.then(setT), []);
  return t;
}

/**
 * Mounts a thumbnail only while it is near the viewport. Off-screen thumbs run JS animation loops
 * that cost as much as visible ones, so they are unmounted. The wrapper fills its fixed-size parent, so nothing shifts.
 */
function LiveThumb({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const Thumb = useThumbs()?.[slug];
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => startTransition(() => setNear(e.isIntersecting)), { rootMargin: "150px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="h-full w-full">
      {near && Thumb && <Thumb />}
    </div>
  );
}

const bySlug = (s: string) => entries.find((e) => e.slug === s)!;

// The hero is a manga page: four slanted panels, each a live component. Gutters lean the same way so they read as one page.
const page: { e: Entry; span: string; clip: string }[] = [
  { e: bySlug("comet-compare"), span: "col-span-4", clip: "polygon(0 0,100% 0,93% 100%,0 100%)" },
  { e: bySlug("kanji-stamp"), span: "col-span-2", clip: "polygon(14% 0,100% 0,100% 100%,0 100%)" },
  { e: bySlug("manga-panel"), span: "col-span-3", clip: "polygon(0 0,100% 0,96% 100%,0 100%)" },
  { e: bySlug("hunter-lanyard"), span: "col-span-3", clip: "polygon(5% 0,100% 0,100% 100%,0 100%)" },
];

export default function Home({ ura, busy, onRelease }: { ura: boolean; busy: boolean; onRelease: () => void }) {
  // Arriving on #/components or #/mcp from another page: this page loads lazily, so scroll once it exists.
  useEffect(() => {
    const id = { "#/components": "components", "#/mcp": "mcp" }[location.hash];
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);
  return (
    <>
      <Header />
      <main>
        <section className="relative isolate overflow-hidden">
          <div aria-hidden className="screentone absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]" />
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-24 lg:pt-20">
            <div data-drag="0.6" className="relative">
              <a
                href="#/components/malevolent-shrine"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-ink-2 py-1 pl-1 pr-3 text-sm text-mute transition hover:border-sakura/60 hover:text-paper"
              >
                <span className="rounded-full bg-gold px-2 py-0.5 font-jp text-xs font-bold text-ink">新</span>
                New: Domain Expansions
              </a>

              <h1 className="mt-6 font-display text-[clamp(2.5rem,6.2vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.03em]">
                Bankai, domain expansions and impact frames for React.
              </h1>
              <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-mute">
                Kami UI is a free, open-source set of anime-inspired components. Each one is a single file you add with the shadcn CLI, then make your own.
              </p>

              <div className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row">
                <CopyCommand cmd={`npx shadcn@latest add ${location.origin}/r/bankai-transition.json`} />
                <button
                  onClick={onRelease}
                  disabled={busy}
                  className="panel panel-lift shrink-0 rounded-xl bg-sakura px-6 py-3 font-semibold text-white disabled:opacity-60"
                >
                  <span className="font-jp">{ura ? "戻る" : "卍解"}</span> {ura ? "Seal the page" : "Release the page"}
                </button>
              </div>
              <p className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-2 text-sm text-mute">
                Or
                <button onClick={toggleVoice} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-0.5 text-paper/90 transition hover:border-sakura/60">
                  <MicIcon className="size-3.5" /> turn on the mic
                </button>
                and say <b className="text-paper">“Bankai”</b>.
              </p>

              <span aria-hidden className="pointer-events-none absolute -right-2 top-0 hidden font-jp text-2xl font-extrabold text-paper/15 [writing-mode:vertical-rl] xl:block">
                神の領域へ
              </span>
            </div>

            <div data-drag="1" className="grid grid-cols-6 grid-rows-[170px_150px] gap-3 sm:grid-rows-[220px_190px] sm:gap-4">
              {page.map(({ e, span, clip }) => (
                <a key={e.slug} href={`#/components/${e.slug}`} aria-label={e.name} className={`slant-frame group relative ${span}`}>
                  <div className="screentone h-full overflow-hidden bg-ink-2" style={{ clipPath: clip }}>
                    <LiveThumb slug={e.slug} />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <Roster />
      </main>
      <Footer />
    </>
  );
}

function Roster() {
  const cats = ["All", ...new Set(entries.map((e) => e.category))];
  const [cat, setCat] = useState("All");
  const shown = cat === "All" ? entries : entries.filter((e) => e.category === cat);

  return (
    <section id="components" className="mx-auto max-w-[1400px] scroll-mt-20 px-4 sm:px-6">
      <div data-drag="0.5" className="flex flex-col gap-5 border-t-2 border-edge pt-10 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Components</h2>
          <p className="mt-2 text-mute">{entries.length} components. Open one to try it, copy the code or read the props.</p>
        </div>
        <div role="group" aria-label="Filter by category" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:justify-end md:overflow-visible md:px-0">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              aria-pressed={cat === c}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition ${cat === c ? "border-edge bg-paper text-ink" : "border-line text-mute hover:border-sakura/60 hover:text-paper"
                }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <section aria-labelledby="agent-context-title" className="mt-8">
        <h3 id="agent-context-title" className="mb-3 font-display text-xl font-bold">Give context to the agent</h3>
        <AgentContext />
      </section>

      <McpSection />

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((e, i) => (
          <a
            key={e.slug}
            href={`#/components/${e.slug}`}
            data-drag={[0.6, 0.8, 1][i % 3]}
            className={`panel panel-lift group flex flex-col overflow-hidden rounded-2xl bg-ink-2 ${cat === "All" && i === 0 ? "lg:col-span-2" : ""}`}
          >
            <div className="screentone relative h-52 overflow-hidden border-b-2 border-edge"><LiveThumb slug={e.slug} /></div>
            <div className="flex items-start justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="font-display text-lg font-bold leading-tight">{e.name}</p>
                <p className="mt-0.5 text-sm text-mute">{e.category}</p>
              </div>
              <span className="shrink-0 font-jp text-xl font-extrabold text-gold">{e.jp}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
