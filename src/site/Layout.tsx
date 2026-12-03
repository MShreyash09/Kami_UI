import { useRef, useSyncExternalStore, type CSSProperties } from "react";
import { entries } from "./catalog";
import { Scenery } from "./Scenery";
import { RasenganChidoriToggle, type Theme } from "../registry/rasengan-chidori-toggle";

export const REPO = "https://github.com/MShreyash09/Kami_UI";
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
    } catch { }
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
                    className={`block rounded-lg px-3 py-1.5 text-sm transition ${e.slug === slug ? "bg-sakura/12 font-semibold text-sakura" : "text-paper/80 hover:bg-ink-3 hover:text-paper"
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
        className="grid size-10 place-items-center rounded-lg border border-white/25 text-white transition hover:border-sakura/70 lg:hidden"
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

/** The logo as the engraved metal plate of a ninja forehead protector. */
function Plate() {
  const rivet = "absolute size-1.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff,#7a828d_60%,#3d434b)]";
  return (
    <a href="#/" aria-label="Kami UI home" className="hb-plate relative flex h-11 shrink-0 items-center gap-2 rounded-md px-5">
      {["left-1.5 top-1.5", "right-1.5 top-1.5", "left-1.5 bottom-1.5", "right-1.5 bottom-1.5"].map((p) => (
        <span key={p} aria-hidden className={`${rivet} ${p}`} />
      ))}
      <span className="hb-engrave font-jp text-2xl font-extrabold leading-none">神</span>
      <span className="hb-engrave font-display text-lg font-extrabold tracking-tight">Kami UI</span>
    </a>
  );
}

// Inspired by a ninja forehead protector: a stitched cloth band with a metal plate and loose tails.
function OriginalHeader({ slug, docs }: { slug?: string; docs?: boolean }) {
  const link = "relative px-3 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-white/65 transition hover:text-white";
  const stitch = "pointer-events-none absolute inset-x-0 border-t border-dashed border-white/20";
  return (
    <header className="sticky top-0 z-50">
      <div className="hb-cloth relative h-16 border-y-2 border-black/50 shadow-[0_8px_20px_-10px_rgb(0_0_0/.6)]">
        <span aria-hidden className={`${stitch} top-1`} />
        <span aria-hidden className={`${stitch} bottom-1`} />
        <div className="mx-auto flex h-full max-w-[1400px] items-center gap-3 px-4 sm:px-6">
          <Plate />
          <nav className="ml-4 hidden items-center gap-1 md:flex">
            <a href="#/components" aria-current={docs ? "page" : undefined} className={`${link} ${docs ? "text-white after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:bg-sakura" : ""}`}>
              Components
            </a>
            <a href={REPO} target="_blank" rel="noreferrer" className={link}>GitHub</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeButton />
            <MenuButton slug={slug} />
          </div>
        </div>
      </div>
      {/* The knot's loose tails */}
      <div aria-hidden className="pointer-events-none absolute right-8 top-full flex gap-1 sm:right-14">
        <span className="hb-cloth hb-tail block h-9 w-3 rounded-b-sm" style={{ "--r": "10deg" } as CSSProperties} />
        <span className="hb-cloth hb-tail block h-12 w-3 rounded-b-sm" style={{ "--r": "-4deg", animationDelay: "-1.3s" } as CSSProperties} />
      </div>
    </header>
  );
}

// Navbar preview: set false to restore the original ninja headband without changing its code.
const SHOW_NAVBAR_SAMPLE = true;

export function Header(props: { slug?: string; docs?: boolean }) {
  return SHOW_NAVBAR_SAMPLE ? <EvaHeader {...props} /> : <OriginalHeader {...props} />;
}

/** Original console artwork inspired by Evangelion Unit-01's violet and lime palette. */
function EvaHeader({ slug, docs }: { slug?: string; docs?: boolean }) {
  return (
    <header className="eva-header sticky top-0 z-50">
      <div className="eva-nav mx-auto flex h-16 max-w-[1400px] items-center gap-4 px-4 sm:px-6">
        <a href="#/" aria-label="Kami UI home" className="eva-brand flex shrink-0 items-center gap-3">
          <span className="eva-mark" aria-hidden>
            <svg viewBox="0 0 44 44" fill="none">
              <path d="M11 2H42V33L31 42H2V11Z" fill="#8c5bff" />
              <path d="M11 2H42V14M2 30V11L11 2" stroke="#c5ff6a" strokeWidth="2" />
              <path d="M33 34H40M37 30V38" stroke="#c5ff6a" strokeWidth="1.5" />
              <text x="21" y="29" fill="white" fontSize="24" textAnchor="middle" fontFamily="'Shippori Mincho', serif" fontWeight="800">神</text>
            </svg>
          </span>
          <span>
            <span className="eva-wordmark">KAMI<span> UI</span><span className="eva-brand-dot">.</span></span>
            <span className="eva-caption">ANIME COMPONENT SYSTEM</span>
          </span>
        </a>

        <span className="eva-divider hidden md:block" aria-hidden />
        <nav aria-label="Main navigation" className="hidden h-full items-center gap-1 md:flex">
          <a href="#/components" aria-current={docs ? "page" : undefined} className={`eva-link ${docs ? "eva-link-active" : ""}`}>
            <span className="eva-index" aria-hidden>01</span> Components
            <svg aria-hidden viewBox="0 0 12 12" fill="none" className="size-3"><path d="M2 2h3v3H2zM7 2h3v3H7zM2 7h3v3H2zM7 7h3v3H7z" stroke="currentColor" /></svg>
          </a>
          <a href={REPO} target="_blank" rel="noreferrer" className="eva-link">
            <span className="eva-index" aria-hidden>02</span> GitHub
            <svg aria-hidden viewBox="0 0 12 12" fill="none" className="size-3"><path d="M3 9 9 3M3 3h6v6" stroke="currentColor" strokeWidth="1.5" /></svg>
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <div className="eva-status hidden xl:flex" aria-hidden>
            <span className="eva-status-dot" />
            <span>{String(entries.length).padStart(2, "0")} COMPONENTS ONLINE</span>
          </div>
          <span className="eva-unit hidden sm:inline-flex" aria-hidden><span>UNIT</span> 01</span>
          <div className="eva-theme"><ThemeButton /></div>
          <MenuButton slug={slug} />
        </div>
      </div>
      <div className="eva-energy" aria-hidden><span /></div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden text-sm text-mute">
      <div className="relative z-10 mx-auto flex max-w-[1400px] flex-col gap-6 px-4 pt-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="flex flex-col gap-2">
          <Logo />
          <p>Free, open-source anime components for React. MIT licensed.</p>
        </div>
        <div className="flex items-center gap-5">
          <a href="#/components" className="hover:text-paper">Components</a>
          <a href={REPO} target="_blank" rel="noreferrer" className="hover:text-paper">GitHub</a>
        </div>
      </div>
      <Scenery />
      <p className="absolute inset-x-0 bottom-4 z-10 text-center font-jp text-base text-white/85 [text-shadow:0_1px_6px_rgb(0_0_0/.6)]">神の領域へ。</p>
    </footer>
  );
}
