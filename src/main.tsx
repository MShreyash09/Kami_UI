import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import "./index.css";
import App from "./App";

// A tab left open across a deploy asks for chunks that no longer exist. Reload once to get the new build.
window.addEventListener("vite:preloadError", (e) => {
  if (!navigator.onLine) return;
  try {
    if (Date.now() - Number(sessionStorage.getItem("kami-reload")) < 10_000) return;
    sessionStorage.setItem("kami-reload", String(Date.now()));
  } catch {
    return;
  }
  e.preventDefault();
  location.reload();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>,
);

// Smooth wheel scrolling is a nicety: start it once the page has loaded.
const smooth = () => void import("./site/smooth-scroll").then((m) => m.start());
if (document.readyState === "complete") smooth();
else addEventListener("load", smooth, { once: true });
