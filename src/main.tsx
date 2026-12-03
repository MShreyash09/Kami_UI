import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import "./index.css";
import App from "./App";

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
