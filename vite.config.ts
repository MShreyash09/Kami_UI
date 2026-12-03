import { readdirSync, readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Shippori Mincho is huge in full. Request only the kana/kanji/punctuation that appear in src.
// Anything else falls back to Noto Serif JP, then the system serif (see --font-jp).
function japaneseSubset(): Plugin {
  return {
    name: "kami-japanese-font-subset",
    transformIndexHtml(html) {
      const src = readdirSync("src", { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && /\.(tsx?|css)$/.test(f.name))
        .map((f) => readFileSync(`${f.parentPath}/${f.name}`, "utf8"))
        .join("");
      const glyphs = [...new Set(src.match(/[　-ヿ一-鿿＀-￯]/g))].join("");
      return html.replace("%JP_TEXT%", encodeURIComponent(glyphs));
    },
  };
}

export default defineConfig({ plugins: [react(), tailwindcss(), japaneseSubset()] });
