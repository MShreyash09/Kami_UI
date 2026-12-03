import { lazy, Suspense, useEffect, useState } from "react";
import { entries } from "./site/catalog";
import { VoiceDock } from "./site/VoiceDock";
import { flipTheme, Header } from "./site/Layout";
import { preloadAll, transitions } from "./site/transitions";

const Home = lazy(() => import("./site/Home"));
const Docs = lazy(() => import("./site/Docs"));
const Featured = lazy(() => import("./site/FeaturedPage"));
const NotFound = lazy(() => import("./registry/not-found").then((m) => ({ default: m.NotFound })));

function useHash() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  // After render, so the roster exists when "#/components" asks for it.
  useEffect(() => {
    const anchor = { "#/components": "components", "#/mcp": "mcp" }[hash];
    if (anchor) document.getElementById(anchor)?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash]);
  return hash;
}

const spells = entries.filter((e) => e.slug in transitions && e.phrases);

export default function App() {
  const hash = useHash();
  const route = hash.match(/^(?:#\/?|#\/components\/?([\w-]*)|#\/(mcp|featured)\/?)?$/);
  const slug = route?.[1];
  const featuredPage = route?.[2] === "featured";
  // Unknown path, unknown hash or unknown component.
  const lost = location.pathname !== import.meta.env.BASE_URL || !route || (!!slug && !entries.some((e) => e.slug === slug));

  // One transition at a time, cast from a button or by voice. Each one flips the site under its cover.
  const [active, setActive] = useState<string | null>(null);
  const [ura, setUra] = useState(false);
  const cast = (s: string) => setActive((a) => a ?? s);
  useEffect(preloadAll, []);

  const Active = active ? transitions[active] : null;
  const docsEntry = slug ? entries.find((e) => e.slug === slug) : undefined;

  return (
    <>
      <div className="min-h-screen bg-ink">
        {lost ? (
          <Suspense fallback={null}>
            <NotFound homeHref={import.meta.env.BASE_URL}>
              <a href={`${import.meta.env.BASE_URL}#/components`} className="rounded-lg border border-white/30 px-6 py-3 font-semibold hover:bg-white/10">
                Browse components
              </a>
            </NotFound>
          </Suspense>
        ) : (
          // The header is already in the entry chunk, so it stays put while the page chunk loads.
          <Suspense fallback={<Header slug={docsEntry?.slug} docs={!!docsEntry} active={featuredPage ? "featured" : undefined} />}>
            {featuredPage ? <Featured /> : !slug ? <Home ura={ura} busy={active !== null} onRelease={() => cast("bankai-transition")} /> : <Docs slug={slug} />}
          </Suspense>
        )}
      </div>

      {Active && (
        <Suspense fallback={null}>
          <Active
            key={active}
            open
            onSwap={() => {
              // The flip swaps the real theme (not a colour invert), so artwork, toggle and mic all stay consistent.
              setUra((v) => !v);
              flipTheme();
            }}
            onComplete={() => setActive(null)}
          />
        </Suspense>
      )}
      <VoiceDock spells={spells} onCast={cast} />
    </>
  );
}
