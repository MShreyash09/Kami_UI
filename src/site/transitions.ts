import { lazy, type LazyExoticComponent } from "react";
import type { TransitionComp } from "./catalog";

// Full-screen transitions load on demand. The page mounts only the one being cast.
const load: Record<string, () => Promise<{ default: TransitionComp }>> = {
  "bankai-transition": () => import("../registry/bankai-transition").then((m) => ({ default: m.BankaiTransition })),
  "malevolent-shrine": () => import("../registry/malevolent-shrine").then((m) => ({ default: m.MalevolentShrine })),
  "infinite-void": () => import("../registry/infinite-void").then((m) => ({ default: m.InfiniteVoid })),
  "mangekyou-sharingan": () => import("../registry/mangekyou-sharingan").then((m) => ({ default: m.MangekyouSharingan })),
  "impact-frame": () => import("../registry/impact-frame").then((m) => ({ default: m.ImpactFrame })),
};

export const transitions: Record<string, LazyExoticComponent<TransitionComp>> = Object.fromEntries(
  Object.entries(load).map(([slug, fn]) => [slug, lazy(fn)]),
);

/** Fetch a transition's chunk ahead of the click. Safe to call repeatedly. */
export const preload = (slug: string) => void load[slug]?.().catch(() => {});

/** After first paint, fetch every transition while the browser is idle. */
export function preloadAll() {
  const run = () => Object.keys(load).forEach(preload);
  if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 6000 });
  else setTimeout(run, 3000);
}
