// Emits public/r/<name>.json (shadcn registry-item format) for every file in src/registry.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

mkdirSync("public/r", { recursive: true });

for (const file of readdirSync("src/registry")) {
  const name = file.replace(/\.tsx$/, "");
  const content = readFileSync(`src/registry/${file}`, "utf8");
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:ui",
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
  console.log(`registry: public/r/${name}.json`);
}
