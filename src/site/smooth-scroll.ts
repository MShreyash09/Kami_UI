// Mouse-wheel smoothing with a light "drag": marked blocks trail the scroll by a few px and settle back.
// No library. Loaded after page load; only runs on fine-pointer, non-reduced-motion, multi-core devices.

// Tune here.
export const K = 6; // glide stiffness per second: higher is snappier, lower is floatier (settles in ~0.7 s at 6)
export const WHEEL = 1; // wheel distance multiplier
export const DRAG_GAIN = 0.011; // px of trail per px/s of scroll speed
export const DRAG_MAX = 14; // px cap
export const VEL_K = 9; // how fast the smoothed speed follows (and decays to rest) per second
const SLOW_MS = 24; // average frame time during motion above which everything switches itself off

// Pure helpers (checked by scripts/check-smooth-scroll.mjs).
/** Trackpads send small pixel deltas. Fractions prove nothing: a mouse notch is 66.67 at 150% display scaling. */
export const isTrackpad = (dy: number, mode: number) => mode === 0 && Math.abs(dy) < 40;
/** Frame-rate independent ease of `cur` toward `target`. */
export const ease = (cur: number, target: number, k: number, dt: number) => cur + (target - cur) * (1 - Math.exp(-k * dt));
/** Trail opposite to travel, capped. */
export const dragOffset = (vel: number, strength = 1) => Math.max(-DRAG_MAX, Math.min(DRAG_MAX, -vel * DRAG_GAIN * strength));

const scrollY = () => window.scrollY;
const maxY = () => document.documentElement.scrollHeight - innerHeight;
const locked = () => getComputedStyle(document.body).overflow === "hidden" || !!document.querySelector("dialog[open]");

/** True if something under the pointer can still scroll that way by itself (code block, sidebar, dialog). */
function innerScroller(t: EventTarget | null, dy: number) {
  for (let el = t instanceof Element ? t : null; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    const o = getComputedStyle(el).overflowY;
    if ((o === "auto" || o === "scroll") && el.scrollHeight > el.clientHeight) {
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
  }
  return false;
}

export function start() {
  if (navigator.hardwareConcurrency <= 4) return;
  const queries = ["(hover: hover) and (pointer: fine)", "(prefers-reduced-motion: no-preference)"].map((q) => matchMedia(q));
  let on = false;
  let dead = false;

  // Wheel glide
  let target = 0;
  let cur = 0;
  let expected = -1;
  let padAt = -1e9;
  let gliding = false;
  // Drag
  const strengths = new Map<Element, number>();
  const seen = new Set<Element>();
  let vel = 0;
  let lastY = 0;
  let quietUntil = 0;
  // Loop
  let raf = 0;
  let last = 0;
  let frames = 0;
  let spent = 0;

  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))), { rootMargin: "100px" });
  const refresh = () => {
    const now = new Set(document.querySelectorAll<HTMLElement>("[data-drag]"));
    for (const el of strengths.keys()) if (!now.has(el as HTMLElement)) (strengths.delete(el), seen.delete(el), io.unobserve(el));
    now.forEach((el) => {
      if (strengths.has(el)) return;
      strengths.set(el, parseFloat(el.dataset.drag!) || 1);
      io.observe(el);
    });
  };
  const clear = () => strengths.forEach((_, el) => (el as HTMLElement).style.removeProperty("translate"));
  const stop = () => {
    gliding = false;
    expected = -1;
  };
  const quiet = (ms = 700) => {
    quietUntil = performance.now() + ms;
    vel = 0;
    stop();
  };

  const tick = (now: number) => {
    raf = 0;
    const raw = now - last;
    const dt = Math.max(1, Math.min(raw, 50)) / 1000;
    last = now;
    if (gliding) {
      cur = ease(cur, target, K, dt);
      if (Math.abs(target - cur) < 0.5) (cur = target, (gliding = false));
      expected = cur;
      scrollTo(0, cur);
    }
    const y = scrollY();
    const jump = Math.abs(y - lastY) > innerHeight * 1.2;
    const still = now < quietUntil || jump || locked();
    vel = still ? 0 : ease(vel, (y - lastY) / dt, VEL_K, dt);
    lastY = y;
    let moving = gliding || Math.abs(vel) * DRAG_GAIN >= 0.05;
    strengths.forEach((s, el) => {
      if (!seen.has(el) || !el.isConnected) return;
      const o = moving ? dragOffset(vel, s) : 0;
      (el as HTMLElement).style.translate = o ? `0 ${o.toFixed(2)}px` : "";
    });
    if (!moving) {
      vel = 0;
      clear();
      frames = spent = 0;
      return;
    }
    // Too slow to be worth it: hand scrolling back to the browser for this session.
    spent += raw;
    if (++frames >= 12 && spent / frames > SLOW_MS) return disable();
    raf = requestAnimationFrame(tick);
  };
  const kick = () => {
    if (raf || dead) return;
    refresh();
    last = performance.now();
    lastY = scrollY();
    frames = spent = 0;
    raf = requestAnimationFrame(tick);
  };

  const onWheel = (e: WheelEvent) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
    // A trackpad flick starts small and can grow large, so the whole burst stays native.
    if (isTrackpad(e.deltaY, e.deltaMode)) padAt = e.timeStamp;
    if (!dy || e.timeStamp - padAt < 250 || locked() || innerScroller(e.target, dy)) return;
    e.preventDefault();
    if (!gliding) cur = target = scrollY();
    target = Math.max(0, Math.min(maxY(), target + dy * WHEEL));
    gliding = true;
    kick();
  };
  // Any scroll we didn't cause (keys, scrollbar, find, anchors, native trackpad) takes over; the drag follows it.
  const onScroll = () => {
    if (gliding && Math.abs(scrollY() - expected) > 2) stop();
    kick();
  };
  const onJump = () => quiet();
  const events: [EventTarget, string, EventListener, AddEventListenerOptions?][] = [
    [window, "wheel", onWheel as EventListener, { passive: false }],
    [window, "scroll", onScroll, { passive: true }],
    [window, "keydown", stop],
    [window, "pointerdown", stop],
    [window, "touchstart", stop, { passive: true }],
    [window, "hashchange", onJump],
    [window, "resize", onJump],
    [window, "kami:jump", onJump],
  ];

  function disable() {
    dead = true;
    sync();
  }
  function sync() {
    const want = !dead && queries.every((q) => q.matches);
    if (want === on) return;
    on = want;
    for (const [t, n, f, o] of events) on ? t.addEventListener(n, f, o) : t.removeEventListener(n, f, o);
    if (!on) {
      stop();
      cancelAnimationFrame(raf);
      raf = 0;
      clear();
      io.disconnect();
      strengths.clear();
      seen.clear();
    }
  }
  queries.forEach((q) => q.addEventListener("change", sync));
  sync();
}
