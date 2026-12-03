import { useState } from "react";

// Shared by the docs and home pages.

function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  return { copied, copy };
}

export function CopyCommand({ cmd }: { cmd: string }) {
  const { copied, copy } = useCopy();
  return (
    // w-full: a button otherwise sizes to its text, and a long command widens the whole page on phones.
    <button
      onClick={() => copy(cmd)}
      className="group flex w-full min-w-0 flex-1 items-center gap-3 rounded-xl border border-line bg-ink-2 px-4 py-3 text-left font-mono text-sm transition hover:border-sakura/50"
      aria-label="Copy install command"
    >
      <span className="text-sakura">$</span>
      <span className="truncate text-paper/90">{cmd}</span>
      <span className="ml-auto shrink-0 text-xs text-mute group-hover:text-paper">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

export function CodeBlock({ code, maxH = true }: { code: string; maxH?: boolean }) {
  const { copied, copy } = useCopy();
  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-ink-2">
      <button
        onClick={() => copy(code)}
        className="absolute right-3 top-3 z-10 rounded-md border border-line bg-ink-3 px-2.5 py-1 text-xs text-mute hover:text-paper"
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <pre className={`overflow-auto p-4 pr-20 font-mono text-[13px] leading-relaxed text-paper/85 sm:p-5 sm:pr-20 ${maxH ? "max-h-[520px]" : ""}`}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function Tabs({ tabs }: { tabs: { label: string; content: React.ReactNode }[] }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div role="tablist" className="mb-3 inline-flex rounded-lg border border-line bg-ink-2 p-1 text-sm">
        {tabs.map((t, j) => (
          <button
            key={t.label}
            role="tab"
            aria-selected={i === j}
            onClick={() => setI(j)}
            className={`rounded-md px-4 py-1.5 transition ${i === j ? "bg-paper text-ink" : "text-mute hover:text-paper"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs[i].content}
    </div>
  );
}
