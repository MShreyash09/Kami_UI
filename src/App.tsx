import { useEffect, useState } from "react";
import Home from "./site/Home";
import Docs from "./site/Docs";
import { entries } from "./site/catalog";
import { VoiceDock } from "./site/VoiceDock";
import { flipTheme } from "./site/Layout";
import { NotFound } from "./registry/not-found";

function useHash() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  // After render, so the roster exists when "#/components" asks for it.
  useEffect(() => {
    if (hash === "#/components") document.getElementById("components")?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash]);
  return hash;
}

const spells = entries.filter((e) => e.Comp && e.phrases);

export default function App() {
  const hash = useHash();
  const route = hash.match(/^(?:#\/?|#\/components\/?([\w-]*))?$/);
  const slug = route?.[1];
  // Unknown path, unknown hash or unknown component.
  const lost = location.pathname !== import.meta.env.BASE_URL || !route || (!!slug && !entries.some((e) => e.slug === slug));

  // One transition at a time, cast from a button or by voice. Each one flips the site under its cover.
  const [active, setActive] = useState<string | null>(null);
  const [ura, setUra] = useState(false);
  const cast = (s: string) => setActive((a) => a ?? s);

  return (
    <>
      <div className="min-h-screen bg-ink">
        {lost ? (
          <NotFound homeHref={import.meta.env.BASE_URL}>
            <a href={`${import.meta.env.BASE_URL}#/components`} className="rounded-lg border border-white/30 px-6 py-3 font-semibold hover:bg-white/10">
              Browse components
            </a>
          </NotFound>
        ) : !slug ? (
          <Home ura={ura} busy={active !== null} onRelease={() => cast("bankai-transition")} />
        ) : (
          <Docs slug={slug} />
        )}
      </div>

      {spells.map(({ slug, Comp }) =>
        Comp ? (
          <Comp key={slug} open={active === slug} onSwap={() => {
            // The flip swaps the real theme (not a colour invert), so artwork, toggle and mic all stay consistent.
            setUra((v) => !v);
            flipTheme();
          }} onComplete={() => setActive(null)} />
        ) : null,
      )}
      <VoiceDock spells={spells} onCast={cast} />
    </>
  );
}
