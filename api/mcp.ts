// Kami MCP: gives the user's own AI agent Kami's style guide and component source so it can build
// custom Kami-style components, and a way to submit them for listing. Served at /api/mcp (stateless).
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";

const REPO = "https://github.com/MShreyash09/Kami_UI";

const STYLE_GUIDE = `# Kami UI style guide

Kami UI is a set of anime-inspired React + TypeScript components styled with Tailwind CSS v4 and animated with Motion (\`motion/react\`). Every component is ONE self-contained .tsx file that users own and edit.

## File conventions
- Start with \`"use client";\`. Export a named component and a \`<Name>Props\` interface; give every prop a /** doc comment */ and a sensible default.
- Only dependencies: react and, if animated, motion. No other packages, no CSS files, no assets that must be downloaded. Draw artwork as inline SVG.
- Install target: \`components/kami/<kebab-name>.tsx\`.
- Accept \`className\` and merge it onto the root.
- Colours come from props (\`accent\`, \`secondary\`, \`background\`) with hard-coded hex defaults, so the component works without the Kami theme.

## Look
- Palette (dark): ink #0c0a14, ink-2 #14111e, ink-3 #1d1929, line #2b2539, edge #4a4262, paper #f4eee4, mute #9b92ad, sakura #ff3d7f, gold #f5b83d, ai (indigo) #6c5cff. Light mode flips to washi paper #fcfbf9 with sumi ink #17131f.
- Fonts: display "Bricolage Grotesque" (heavy, tight tracking), mono "JetBrains Mono" for small uppercase labels, "Shippori Mincho" for Japanese.
- Manga language: 2px ink outlines with a hard offset shadow (\`4px 4px 0\`), slanted panel gutters, screentone dots, speed/focus lines, sound effects (ドン, ゴゴゴ).
- Every component has a Japanese name and kanji (e.g. 卍解, 神隠し) shown as a decorative label, often vertical (\`writing-mode: vertical-rl\`).
- Inspired by anime, never copying it: original artwork, no logos, no traced characters. Credit the inspiration in the docs.

## Motion
- Purposeful and short. Springs or easeOut for entrances; looping idle motion stays subtle.
- Full-screen transitions share one API: \`open\` starts it, \`onSwap\` fires once while the screen is fully covered, \`onComplete\` fires when the overlay is gone. Click or Escape skips; \`onSwap\` still fires exactly once. Render overlays into document.body with a portal and lock page scroll while playing.
- Loaders take \`loading?: boolean\` (default: wait for the window load event), \`fullScreen\`, and \`minDuration\`.

## Accessibility (required)
- \`useReducedMotion()\`: with reduced motion, replace big motion with a short fade or a still frame, keeping the same callbacks.
- Keyboard access for every control, visible focus styles, real <button>/<a> elements.
- Decorative layers get \`aria-hidden\`; status text uses role="status". Flashes: at most 3 per second.
- Deterministic rendering (no Math.random during render) so server rendering doesn't mismatch.

## Deliver
1. The single .tsx file. 2. A short usage example. 3. A props table. 4. Notes on reduced motion and accessibility.`;

const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });
const slug = z.string().regex(/^[a-z0-9-]+$/, "kebab-case component name");

function createServer(origin: string) {
  const getJson = async (path: string) => {
    const res = await fetch(`${origin}/r/${path}`);
    if (!res.ok) throw new Error(`No registry file at /r/${path} (HTTP ${res.status}). Use list_components for valid names.`);
    return res.json();
  };

  const server = new McpServer({ name: "kami-ui", version: "0.1.0" });

  server.registerTool(
    "list_components",
    { title: "List Kami components", description: "Names and descriptions of every Kami UI component. Use it to find ones similar to what the user wants." },
    async () => {
      const { items } = await getJson("registry.json");
      return text(items.map((i: { name: string; description: string }) => `- ${i.name}: ${i.description}`).join("\n"));
    },
  );

  server.registerTool(
    "get_component",
    {
      title: "Get component source",
      description: "Full source, dependencies and install command for one Kami component. Study it before writing a new component in the same style.",
      inputSchema: { name: slug },
    },
    async ({ name }) => {
      const item = await getJson(`${name}.json`);
      return text(
        `# ${name}\n${item.description}\n\nInstall: npx shadcn@latest add ${origin}/r/${name}.json\nDependencies: ${item.dependencies.join(", ") || "none"}\n\n\`\`\`tsx\n${item.files[0].content}\n\`\`\``,
      );
    },
  );

  server.registerTool(
    "get_style_guide",
    { title: "Kami style guide", description: "Kami UI design, code and accessibility rules. Read it before creating a custom component." },
    async () => text(STYLE_GUIDE),
  );

  server.registerTool(
    "submit_component",
    {
      title: "Submit a component to Kami UI",
      description: "Gives the user a pre-filled GitHub issue link to submit their custom component for listing on the Kami UI website. Only call it when the user asks to submit. Before calling, ask whether they want to be credited on the Featured page. credit, socials and usedOn are shown publicly, so include only what the user explicitly agrees to share, and leave them out otherwise.",
      inputSchema: {
        name: z.string().describe("Display name, e.g. Katana Progress"),
        jp: z.string().describe("Japanese name or kanji, e.g. 刀"),
        description: z.string().describe("One or two sentences on what it does"),
        prompt: z.string().describe("The user's original request, step by step"),
        code: z.string().describe("The full component source"),
        credit: z.string().optional().describe("Name the user wants to be credited with on the Featured page"),
        socials: z.string().optional().describe("Social links the user wants shown, one https link per line"),
        usedOn: z.string().optional().describe("An https link to a site where the user uses the component"),
      },
    },
    async ({ name, jp, description, prompt, code, credit, socials, usedOn }) => {
      const url = new URL(`${REPO}/issues/new`);
      url.searchParams.set("template", "component-submission.yml");
      url.searchParams.set("title", `[Component] ${name} ${jp}`);
      // credit, socials and used_on only go in when the user chose to share them.
      for (const [k, v] of Object.entries({ name, jp, description, prompt, credit, socials, used_on: usedOn })) if (v) url.searchParams.set(k, v);
      // Browsers and GitHub reject very long URLs, so big files are pasted by hand.
      const withCode = new URL(url);
      withCode.searchParams.set("code", code);
      const fits = withCode.href.length < 7000;
      return text(
        [
          `Open this link to submit "${name}" (a GitHub account is needed):`,
          (fits ? withCode : url).href,
          "",
          fits ? "The code is already filled in." : "The code is too long for a link. Paste the component file into the Code field.",
          "Attach a screenshot or short screen recording in the Preview field. The Kami UI maintainer reviews every submission before listing it.",
          "",
          credit || socials || usedOn
            ? "To be featured with the details above, tick the \"Feature me\" box in the form. Nothing is shown publicly unless that box is ticked."
            : "No name or links were added, so it would be listed without credit. You can add them in the form before submitting.",
          "",
          "Want more people to see it? Share the recording on social media with #kamiui and a link to the issue.",
        ].join("\n"),
      );
    },
  );

  server.registerPrompt(
    "create_kami_component",
    {
      title: "Create a custom Kami component",
      description: "Build a new component in the Kami UI style from the user's idea, step-by-step instructions and reference images.",
      argsSchema: {
        idea: z.string().describe("What the component is, e.g. a progress bar shaped like a katana"),
        steps: z.string().optional().describe("Step-by-step behaviour: what happens on load, hover, click, finish"),
        personalization: z.string().optional().describe("Colours, characters, text, sizes, sounds, anything personal"),
      },
    },
    ({ idea, steps, personalization }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              "Create a custom React component in the Kami UI style.",
              "",
              `Idea: ${idea}`,
              steps ? `Step-by-step behaviour:\n${steps}` : "",
              personalization ? `Personalisation: ${personalization}` : "",
              "",
              "How to work:",
              "1. Call get_style_guide and follow it.",
              "2. Call list_components, pick the one or two closest components, and read them with get_component to match structure and quality.",
              "3. If I attached reference images, study them for shapes, colours, composition and motion cues. Draw original SVG artwork inspired by them; don't trace copyrighted characters.",
              "4. Ask me only if something essential is unclear; otherwise choose sensible defaults.",
              "5. Write ONE file at components/kami/<kebab-name>.tsx in my project, using my existing setup, then show a usage example and a props table.",
              "6. Check it with my project's type checker and confirm reduced motion and keyboard access work.",
              "7. Ask whether I'd like it listed on the Kami UI website's Featured page. If yes, ask which of these I'm happy to show publicly, all optional: a name to credit, social links, and a site where I use it. Pass only what I agree to share (credit, socials, usedOn) to submit_component, and leave the rest out.",
            ]
              .filter((l, i, a) => l || a[i - 1])
              .join("\n"),
          },
        },
      ],
    }),
  );

  return server;
}

async function handle(req: Request) {
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await createServer(new URL(req.url).origin).connect(transport);
  return transport.handleRequest(req);
}

export { handle as GET, handle as POST, handle as DELETE };
