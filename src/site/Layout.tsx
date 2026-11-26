import { useRef, useSyncExternalStore } from "react";
import { entries } from "./catalog";
import { RasenganChidoriToggle, type Theme } from "../registry/rasengan-chidori-toggle";

export const REPO = "https://github.com/MShreyash09/anime-component-library";
const cats = [...new Set(entries.map((e) => e.category))];

export function Logo() {
  return (
    <a href="#/" className="flex shrink-0 items-center gap-2 font-display text-lg font-extrabold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-sakura font-jp text-lg text-white shadow-[2px_2px_0_var(--color-edge)]">神</span>
      Kami UI
    </a>
  );
}

// The theme lives on <html class="dark"> (set before paint in index.html). Everything reads it from here,
// so the toggle and the Bankai page flip can never disagree.
const THEME_EVENT = "kami:theme";
const readTheme = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");
export function setTheme(t: Theme, persist = true) {
  document.documentElement.classList.toggle("dark", t === "dark");
  if (persist) {
    try {
      localStorage.setItem("kami-theme", t);
    } catch {}
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}
export const flipTheme = () => setTheme(readTheme() === "dark" ? "light" : "dark", false);
export function useTheme() {
  return useSyncExternalStore((cb) => {
    window.addEventListener(THEME_EVENT, cb);
    return () => window.removeEventListener(THEME_EVENT, cb);
  }, readTheme);
}

/** Site theme switch. */
export function ThemeButton({ className }: { className?: string }) {
  return <RasenganChidoriToggle theme={useTheme()} onThemeChange={setTheme} className={className} />;
}

/** Every component, grouped by category. Used by the docs sidebar and the phone menu. */
export function ComponentNav({ slug, onPick }: { slug?: string; onPick?: () => void }) {
  return (
    <nav aria-label="Components" className="space-y-6">
      {cats.map((c) => (
        <div key={c}>
          <p className="mb-1.5 px-3 text-xs font-semibold text-mute">{c}</p>
          <ul className="space-y-0.5">
            {entries
              .filter((e) => e.category === c)
              .map((e) => (
                <li key={e.slug}>
                  <a
                    href={`#/components/${e.slug}`}
                    onClick={onPick}
                    aria-current={e.slug === slug ? "page" : undefined}
                    className={`block rounded-lg px-3 py-1.5 text-sm transition ${
                      e.slug === slug ? "bg-sakura/12 font-semibold text-sakura" : "text-paper/80 hover:bg-ink-3 hover:text-paper"
                    }`}
                  >
                    {e.name}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Phone and tablet menu: a native modal dialog, so focus trapping and Esc come for free. */
function MenuButton({ slug }: { slug?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button
        onClick={() => ref.current?.showModal()}
        aria-label="Open menu"
        className="grid size-10 place-items-center rounded-lg border border-line text-paper transition hover:border-sakura/60 lg:hidden"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h10" />
        </svg>
      </button>
      <dialog
        ref={ref}
        onClick={(e) => e.target === ref.current && close()}
        className="m-0 ml-auto h-dvh max-h-none w-[min(20rem,88vw)] border-l-2 border-edge bg-ink p-0 text-paper backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <Logo />
            <button onClick={close} aria-label="Close menu" className="grid size-10 place-items-center rounded-lg text-mute hover:text-paper">
              ✕
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-2 py-4">
            <div className="mb-6 space-y-0.5 px-1">
              <a href="#/" onClick={close} className="block rounded-lg px-3 py-2 font-semibold hover:bg-ink-3">Home</a>
              <a href={REPO} target="_blank" rel="noreferrer" className="block rounded-lg px-3 py-2 font-semibold hover:bg-ink-3">GitHub</a>
            </div>
            <ComponentNav slug={slug} onPick={close} />
          </div>
        </div>
      </dialog>
    </>
  );
}

export function Header({ slug, docs }: { slug?: string; docs?: boolean }) {
  const link = "rounded-lg px-3 py-1.5 transition hover:bg-ink-3 hover:text-paper";
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6">
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 text-sm text-mute md:flex">
          <a href="#/components" className={`${link} ${docs ? "text-paper" : ""}`}>Components</a>
          <a href={REPO} target="_blank" rel="noreferrer" className={link}>GitHub</a>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeButton />
          <MenuButton slug={slug} />
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-10 text-sm text-mute sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-2">
          <Logo />
          <p>Free, open-source anime components for React. MIT licensed.</p>
        </div>
        <div className="flex items-center gap-5">
          <a href="#/components" className="hover:text-paper">Components</a>
          <a href={REPO} target="_blank" rel="noreferrer" className="hover:text-paper">GitHub</a>
          <span className="font-jp text-base text-paper/60">神の領域へ。</span>
        </div>
      </div>
    </footer>
  );
}
