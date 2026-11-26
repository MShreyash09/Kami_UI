import { useState } from "react";
import { entries } from "./catalog";
import { RasenganChidoriToggle, type Theme } from "../registry/rasengan-chidori-toggle";
import { CopyCommand } from "./Docs";
import { MicIcon, toggleVoice } from "./VoiceDock";

export default function Home({ ura, busy, onRelease }: { ura: boolean; busy: boolean; onRelease: () => void }) {
  return (
    <div className="pt-4">
      <Nav />
      <main>
        <section className="relative isolate -mt-20 flex min-h-[92vh] flex-col items-center justify-center overflow-hidden px-4 pt-28 text-center">
          <div aria-hidden className="speed-lines absolute inset-0 -z-10" />
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[42%] -z-10 -translate-x-1/2 -translate-y-1/2 select-none font-jp text-[min(70vw,640px)] font-extrabold leading-none text-paper/[0.03]"
          >
            神
          </div>
          <div aria-hidden className="absolute -z-10 size-[520px] rounded-full bg-sakura/15 blur-[120px]" />

          <p className="mb-6 rounded-full border border-line bg-ink-2/80 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.25em] text-mute">
            <span className="text-gold">新</span> · Ep. 02 — Domain Expansions are here
          </p>
          <h1 className="max-w-4xl font-display text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight">
            Components with a <span className="relative whitespace-nowrap text-sakura">final form<span aria-hidden className="absolute -right-6 -top-4 font-jp text-2xl text-gold">!!</span></span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-mute">
            Kami UI is a free, open-source collection of anime-inspired React components: transformations, impact frames, speed lines. One file each, installed with the shadcn CLI.
          </p>

          <div className="mt-10 flex w-full max-w-2xl flex-col items-stretch gap-3 sm:flex-row">
            <CopyCommand cmd={`npx shadcn@latest add ${location.origin}/r/bankai-transition.json`} />
            <button
              onClick={onRelease}
              disabled={busy}
              className="shrink-0 rounded-xl bg-sakura px-6 py-3 font-semibold text-white shadow-[0_0_40px_-8px_var(--color-sakura)] transition hover:brightness-110 active:scale-95 disabled:opacity-60"
            >
              {ura ? "Seal it — 戻る" : "Release — 卍解"}
            </button>
          </div>
          <p className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-xs text-mute">
            Press it, or
            <button onClick={toggleVoice} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-paper/90 transition hover:border-sakura/60">
              <MicIcon className="size-3.5" /> turn on the mic
            </button>
            and say <b className="text-paper">“Bankai”</b>. The page flips.
          </p>
        </section>

        <section className="mx-auto w-[min(1100px,calc(100%-2rem))]">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-sakura">Arc 01</p>
              <h2 className="mt-2 font-display text-3xl font-bold">The roster</h2>
            </div>
            <a href="#/components" className="text-sm text-mute hover:text-paper">View all →</a>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {entries.map((e) => (
              <a
                key={e.slug}
                href={e.soon ? undefined : `#/components/${e.slug}`}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-ink-2 transition ${e.soon ? "cursor-default" : "hover:-translate-y-1 hover:border-sakura/50"
                  }`}
              >
                <div className="screentone relative h-48 border-b border-line overflow-hidden">
                  {e.Thumb ? (
                    <e.Thumb />
                  ) : (
                    <div className="grid h-full place-items-center font-jp text-5xl font-extrabold text-paper/10">{e.jp}</div>
                  )}
                </div>
                <div className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-semibold">{e.name}</p>
                    <p className="text-sm text-mute">{e.category}</p>
                  </div>
                  {e.soon ? (
                    <span className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-mute">Soon</span>
                  ) : (
                    <span className="font-jp text-lg text-gold">{e.jp}</span>
                  )}
                </div>
              </a>
            ))}
          </div>
        </section>

      </main>
      <Footer />
    </div >
  );
}

export function Logo() {
  return (
    <a href="#/" className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-sakura font-jp text-lg text-white">神</span>
      Kami UI
    </a>
  );
}

/** Site theme switch. The theme lives on <html class="dark"> and in localStorage (see index.html). */
export function ThemeButton({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.classList.contains("dark") ? "dark" : "light"));
  const change = (t: Theme) => {
    setTheme(t);
    document.documentElement.classList.toggle("dark", t === "dark");
    try {
    localStorage.setItem("kami-theme", t);
  } catch { }
};
return <RasenganChidoriToggle theme={theme} onThemeChange={change} className={className} />;
}

function Nav() {
  return (
    <header className="sticky top-4 z-50 mx-auto flex w-[min(1100px,calc(100%-2rem))] items-center justify-between rounded-2xl border border-line bg-ink/70 px-4 py-2.5 backdrop-blur-md">
      <Logo />
      <nav className="flex items-center gap-1 text-sm text-mute">
        <a href="#/" className="rounded-lg px-3 py-1.5 hover:bg-ink-3 hover:text-paper">Home</a>
        <a href="#/components" className="rounded-lg px-3 py-1.5 hover:bg-ink-3 hover:text-paper">Components</a>
        <ThemeButton className="ml-2" />
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mx-auto mt-24 flex w-[min(1100px,calc(100%-2rem))] flex-col items-center justify-between gap-4 border-t border-line py-10 text-sm text-mute sm:flex-row">
      <Logo />
      <p>Open source anime components for React. MIT licensed.</p>
      <p className="font-jp text-base text-paper/60">神の領域へ。</p>
    </footer>
  );
}

