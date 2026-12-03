// Run: node --experimental-strip-types scripts/check-smooth-scroll.mjs
import assert from "node:assert/strict";
import { isTrackpad, ease, dragOffset, DRAG_MAX } from "../src/site/smooth-scroll.ts";

assert.equal(isTrackpad(100, 0), false); // mouse wheel notch
assert.equal(isTrackpad(3, 0), true); // trackpad
assert.equal(isTrackpad(66.67, 0), false); // mouse notch at 150% display scaling
assert.equal(isTrackpad(3, 1), false); // line mode (Firefox wheel)
// Same distance at 30 and 120 fps within 1%.
const run = (fps) => { let c = 0; for (let i = 0; i < fps * 0.5; i++) c = ease(c, 100, 6, 1 / fps); return c; };
assert.ok(Math.abs(run(30) - run(120)) < 1);
assert.ok(run(60) > 90 && run(60) < 100); // glides and settles near the target
assert.equal(dragOffset(1e6), -DRAG_MAX); // capped, opposite to travel
assert.equal(dragOffset(-1e6), DRAG_MAX);
assert.equal(dragOffset(0) + 0, 0);
assert.ok(Math.abs(dragOffset(500, 0.5)) < Math.abs(dragOffset(500, 1)));
console.log("smooth-scroll checks ok");
