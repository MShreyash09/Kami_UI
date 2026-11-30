// Emits public/r/<name>.json (shadcn registry-item format) for every file in src/registry,
// plus public/r/registry.json, the index that shadcn's MCP and the Kami MCP (api/mcp.ts) read.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

mkdirSync("public/r", { recursive: true });

// Descriptions come from the docs catalog, so they're written once.
const catalog = readFileSync("src/site/catalog.tsx", "utf8");
const descriptions = Object.fromEntries(
  [...catalog.matchAll(/slug: "([\w-]+)",[\s\S]*?\n {4}description:\s*"((?:[^"\\]|\\.)*)"/g)].map(([, slug, d]) => [slug, d]),
);

const items = [];
for (const file of readdirSync("src/registry")) {
  const name = file.replace(/\.tsx$/, "");
  const content = readFileSync(`src/registry/${file}`, "utf8");
  if (!descriptions[name]) throw new Error(`registry: no catalog description for ${name}`);
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:ui",
    description: descriptions[name],
    dependencies: content.includes('"motion/react"') ? ["motion"] : [],
    files: [
      {
        path: `registry/kami/${file}`,
        type: "registry:ui",
        target: `components/kami/${file}`,
        content,
      },
    ],
  };
  writeFileSync(`public/r/${name}.json`, JSON.stringify(item, null, 2));
  items.push({ name, type: item.type, description: item.description, dependencies: item.dependencies, files: item.files.map(({ content, ...f }) => f) });
  console.log(`registry: public/r/${name}.json`);
}

writeFileSync(
  "public/r/registry.json",
  JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "kami", homepage: "https://github.com/MShreyash09/anime-component-library", items }, null, 2),
);
console.log("registry: public/r/registry.json");
