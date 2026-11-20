import { useEffect, useState } from "react";
import Home from "./site/Home";
import Docs from "./site/Docs";
import { entries } from "./site/catalog";
import { VoiceDock } from "./site/VoiceDock";

function useHash() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const on = () => {
      setHash(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

const spells = entries.filter((e) => e.Comp && e.phrases);

export default function App() {
  const hash = useHash();
  const slug = hash.match(/^#\/components\/?([\w-]*)/)?.[1];

  // One transition at a time, cast from a button or by voice. Each one flips the site under its cover.
  const [active, setActive] = useState<string | null>(null);
  const [ura, setUra] = useState(false);
  const cast = (s: string) => setActive((a) => a ?? s);

  return (
    <>
      <div className="min-h-screen bg-ink" style={ura ? { filter: "invert(1) hue-rotate(180deg)" } : undefined}>
        {slug === undefined ? (
          <Home ura={ura} busy={active !== null} onRelease={() => cast("bankai-transition")} />
        ) : (
          <Docs slug={slug} />
        )}
      </div>

      {spells.map(({ slug, Comp }) =>
        Comp ? (
          <Comp key={slug} open={active === slug} onSwap={() => setUra((v) => !v)} onComplete={() => setActive(null)} />
        ) : null,
      )}
      <VoiceDock spells={spells} onCast={cast} />
    </>
  );
}
