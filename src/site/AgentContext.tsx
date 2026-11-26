import { useId, useState } from "react";
import { entries, type Entry } from "./catalog";

function componentPrompt(entry: Entry) {
  const site = new URL(import.meta.env.BASE_URL, window.location.origin);
  const registry = new URL(`r/${entry.slug}.json`, site).href;
  const dependencies = entry.deps?.length ? entry.deps.join(", ") : "None beyond React";

  return [
    `Add Kami UI's ${entry.name} (${entry.slug}) to my website where requested.`,
    "",
    "Kami UI is an open-source registry of anime-inspired React and TypeScript components styled with Tailwind CSS. The shadcn CLI copies the component source into my project, where it can be customized.",
    "",
    `Component: ${entry.description}`,
    `Required extra dependencies: ${dependencies}`,
    `Component docs: ${new URL(`#/components/${entry.slug}`, site).href}`,
    `Registry JSON: ${registry}`,
    `Library guide: ${new URL("llms.txt", site).href}`,
    "",
    "Integration:",
    "1. Inspect my project's React, Tailwind, package manager, and import aliases. Use the existing setup and design tokens.",
    `2. If shadcn is configured, run: npx shadcn@latest add ${registry}`,
    "   For manual installation, read the registry JSON, copy files[].content into the project's component directory, and install only its declared dependencies.",
    "3. Import from the actual installed path. Treat example asset paths and placeholder copy as examples. Use client-side boundaries where the framework requires them.",
    "4. Preserve keyboard access and reduced-motion preferences. Keep full-screen effects user-triggered and microphone access opt-in. Verify the integration using the project's existing checks.",
    "",
    ...(entry.usage ? ["Usage example:", "~~~tsx", entry.usage, "~~~", ""] : []),
    ...(entry.props?.length ? ["Props:", ...entry.props.map(({ name, type, description, default: defaultValue }) =>
      `- ${name} (${type}${defaultValue === undefined ? "" : `, default ${defaultValue}`}): ${description}`), ""] : []),
    ...(entry.notes?.length ? ["Component notes:", ...entry.notes.map((note) => `- ${note}`)] : []),
  ].join("\n").trimEnd();
}

function CopyAgentPrompt({ entry }: { entry: Entry }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const prompt = componentPrompt(entry);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={copy} className="rounded-lg bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:opacity-85">
          Copy agent prompt
        </button>
        <a href={`${import.meta.env.BASE_URL}llms.txt`} className="text-sm text-mute underline underline-offset-4 hover:text-paper">
          Library guide (llms.txt)
        </a>
      </div>
      <p role="status" className={status === "idle" ? "sr-only" : "mt-2 text-sm text-mute"}>
        {status === "copied" ? "Prompt copied." : status === "error" ? "Clipboard unavailable. Open the prompt below and copy it manually." : ""}
      </p>
      <details className="mt-3">
        <summary className="w-fit cursor-pointer text-sm text-mute hover:text-paper">View prompt</summary>
        <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-line bg-ink p-3 font-mono text-xs leading-relaxed text-paper">
          <code>{prompt}</code>
        </pre>
      </details>
    </div>
  );
}

export function AgentContext({ entry }: { entry?: Entry }) {
  const selectId = useId();
  const [slug, setSlug] = useState(entries[0].slug);
  const selected = entry ?? entries.find((item) => item.slug === slug)!;

  return (
    <div className="rounded-2xl border border-line bg-ink-2 p-4 sm:p-5">
      <p className="text-sm leading-relaxed text-mute">
        {entry ? `Copy the ${entry.name} prompt into your coding agent and tell it where to add the component.` : "Choose a component, copy its prompt, and tell your coding agent where to add it."}
      </p>
      {!entry && (
        <div className="mt-4">
          <label htmlFor={selectId} className="mb-1.5 block text-sm font-semibold">Component</label>
          <select id={selectId} value={slug} onChange={(event) => setSlug(event.target.value)} className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-sm text-paper sm:max-w-xs">
            {entries.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
        </div>
      )}
      <div className="mt-4">
        <CopyAgentPrompt key={selected.slug} entry={selected} />
      </div>
    </div>
  );
}
