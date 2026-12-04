import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { entries } from "./catalog";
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
              <a href="#/mcp" onClick={close} className="block rounded-lg px-3 py-2 font-semibold hover:bg-ink-3">MCP</a>
              <a href="#/featured" onClick={close} className="block rounded-lg px-3 py-2 font-semibold hover:bg-ink-3">Featured</a>
              <a href={REPO} target="_blank" rel="noreferrer" className="block rounded-lg px-3 py-2 font-semibold hover:bg-ink-3">GitHub</a>
            </div>
            <ComponentNav slug={slug} onPick={close} />
          </div>
        </div>
      </dialog>
    </>
  );
}

/** Live GitHub star count, cached per tab so navigating doesn't refetch. */
function useStars() {
  const [n, setN] = useState<number | null>(() => Number(sessionStorage.getItem("kami-stars")) || null);
  useEffect(() => {
    fetch("https://api.github.com/repos/MShreyash09/Kami_UI")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setN(d.stargazers_count);
        sessionStorage.setItem("kami-stars", String(d.stargazers_count));
      })
      .catch(() => { });
  }, []);
  return n;
}

/** Star on GitHub: hard-shadow manga button. Hover spins the star and bursts speed lines. */
function StarButton() {
  const n = useStars();
  return (
    <a
      href={REPO}
      target="_blank"
      rel="noreferrer"
      aria-label={`Star Kami UI on GitHub${n === null ? "" : `, ${n} stars`}`}
      className="gh-star mr-10 hidden h-9 items-center gap-3 rounded-md border-2 border-edge bg-paper px-3 font-mono text-xs font-bold text-ink-3 sm:flex"
    >
      <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
        <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
      </svg>
      <span>Star</span>
      <span className="relative flex items-center gap-1 border-l-2 border-ink-3 pl-2">
        <svg viewBox="0 0 24 24" className="gh-star-icon size-4 fill-gold stroke-ink-3" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
          <path d="m12 2 3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.6 5.7 21.3l1.5-7.1L1.8 9.4 9 8.6z" />
        </svg>
        <span className="min-w-[1ch] tabular-nums">{n ?? "–"}</span>
        <span aria-hidden className="gh-burst pointer-events-none absolute left-4 top-1/2 size-0">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <i key={i} style={{ "--a": `${i * 45}deg` } as CSSProperties} />
          ))}
        </span>
      </span>
    </a>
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

const useHash = () =>
  useSyncExternalStore((cb) => {
    window.addEventListener("hashchange", cb);
    return () => window.removeEventListener("hashchange", cb);
  }, () => location.hash);

// Inspired by a ninja forehead protector: a stitched cloth band with a metal plate and loose tails.
export function Header({ slug, docs, active }: { slug?: string; docs?: boolean; active?: "featured" }) {
  const hash = useHash();
  const on = "text-white after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:bg-sakura";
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
            <a href="#/components" aria-current={docs || hash === "#/components" ? "page" : undefined} className={`${link} ${docs || hash === "#/components" ? on : ""}`}>
              Components
            </a>
            <a href="#/mcp" aria-current={hash === "#/mcp" ? "page" : undefined} className={`${link} ${hash === "#/mcp" ? on : ""}`}>MCP</a>
            <a href="#/featured" aria-current={active === "featured" ? "page" : undefined} className={`${link} ${active === "featured" ? on : ""}`}>
              Featured
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <StarButton />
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
