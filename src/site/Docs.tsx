import { useState } from "react";
import { entries, type Entry } from "./catalog";
import { Logo, ThemeButton } from "./Home";
import { MicIcon, toggleVoice } from "./VoiceDock";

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
    <button
      onClick={() => copy(cmd)}
      className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-line bg-ink-2 px-4 py-3 text-left font-mono text-sm transition hover:border-sakura/50"
      aria-label="Copy install command"
    >
      <span className="text-sakura">$</span>
      <span className="truncate text-paper/90">{cmd}</span>
      <span className="ml-auto shrink-0 text-xs text-mute group-hover:text-paper">{copied ? "copied!" : "copy"}</span>
    </button>
  );
}

function CodeBlock({ code, maxH = true }: { code: string; maxH?: boolean }) {
  const { copied, copy } = useCopy();
  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-ink-2">
      <button
        onClick={() => copy(code)}
        className="absolute right-3 top-3 z-10 rounded-md border border-line bg-ink-3 px-2.5 py-1 font-mono text-xs text-mute hover:text-paper"
      >
        {copied ? "copied!" : "copy"}
      </button>
      <pre className={`overflow-auto p-5 pr-20 font-mono text-[13px] leading-relaxed text-paper/85 ${maxH ? "max-h-[520px]" : ""}`}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Tabs({ tabs }: { tabs: { label: string; content: React.ReactNode }[] }) {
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
            className={`rounded-md px-4 py-1.5 transition ${i === j ? "bg-ink-3 text-paper" : "text-mute hover:text-paper"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs[i].content}
    </div>
  );
}

function Sidebar({ slug }: { slug: string }) {
  const cats = [...new Set(entries.map((e) => e.category))];
  return (
    <aside className="border-line lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-r">
      <div className="flex items-center justify-between p-5">
        <Logo />
        <ThemeButton />
      </div>
      <nav className="flex gap-6 overflow-x-auto px-5 pb-5 lg:flex-col lg:overflow-visible">
        {cats.map((c) => (
          <div key={c} className="shrink-0">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-mute/70">{c}</p>
            <ul className="space-y-0.5">
              {entries
                .filter((e) => e.category === c)
                .map((e) => (
                  <li key={e.slug}>
                    {e.soon ? (
                      <span className="flex items-center justify-between gap-3 px-3 py-1.5 text-sm text-mute/50">
                        {e.name}
                        <span className="font-mono text-[10px] uppercase">soon</span>
                      </span>
                    ) : (
                      <a
                        href={`#/components/${e.slug}`}
                        className={`block rounded-lg px-3 py-1.5 text-sm transition ${
                          e.slug === slug ? "bg-sakura/15 text-sakura" : "text-paper/80 hover:bg-ink-3"
                        }`}
                      >
                        {e.name}
                      </a>
                    )}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}

function ComponentPage({ e }: { e: Entry }) {
  const cmd = `npx shadcn@latest add ${location.origin}/r/${e.slug}.json`;
  const Demo = e.Demo!;
  return (
    <article className="mx-auto w-full max-w-4xl px-5 py-10 lg:px-10">
      <p className="font-mono text-xs text-mute">
        <a href="#/" className="hover:text-paper">Kage UI</a> / <a href="#/components" className="hover:text-paper">Components</a> /{" "}
        <span className="text-paper">{e.name}</span>
      </p>
      <h1 className="mt-4 flex items-baseline gap-4 font-display text-4xl font-extrabold tracking-tight">
        {e.name}
        <span className="font-jp text-2xl text-gold">{e.jp}</span>
      </h1>
      <p className="mt-3 max-w-2xl text-mute">{e.description}</p>
      {e.say && (
        <button
          onClick={toggleVoice}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-ink-2 px-3.5 py-1.5 text-sm text-mute transition hover:border-sakura/60 hover:text-paper"
        >
          <MicIcon className="size-4 text-sakura" />
          Voice: say <b className="text-paper">“{e.say}”</b>
        </button>
      )}

      <div className="mt-8">
        <Tabs
          tabs={[
            {
              label: "Preview",
              content: (
                <div className="screentone relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-xl border border-line bg-ink-2 p-8">
                  <Demo />
                </div>
              ),
            },
            { label: "Code", content: <CodeBlock code={e.source!} /> },
          ]}
        />
      </div>

      <Section title="Installation">
        <Tabs
          tabs={[
            { label: "CLI", content: <CopyCommand cmd={cmd} /> },
            {
              label: "Manual",
              content: (
                <ol className="space-y-4 text-sm text-mute">
                  {e.deps!.length > 0 && (
                    <li>
                      Install the dependencies.
                      <div className="mt-2"><CopyCommand cmd={`npm i ${e.deps!.join(" ")}`} /></div>
                    </li>
                  )}
                  <li>
                    Copy the source from the <b className="text-paper">Code</b> tab into{" "}
                    <code className="text-paper">components/kage/{e.slug}.tsx</code>.
                  </li>
                </ol>
              ),
            },
          ]}
        />
      </Section>

      <Section title="Usage">
        <CodeBlock code={e.usage!} maxH={false} />
      </Section>

      <Section title="Props">
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-ink-2 font-mono text-xs uppercase tracking-wider text-mute">
              <tr>
                <th className="px-4 py-3">Prop</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Default</th>
                <th className="px-4 py-3">Description</th>
              </tr>
            </thead>
            <tbody>
              {e.props!.map((p) => (
                <tr key={p.name} className="border-t border-line align-top">
                  <td className="px-4 py-3 font-mono text-sakura">{p.name}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-paper/80">{p.type}</td>
                  <td className="px-4 py-3 font-mono text-xs text-mute">{p.default ?? "—"}</td>
                  <td className="px-4 py-3 text-mute">{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Notes">
        <ul className="list-disc space-y-2 pl-5 text-sm text-mute">
          {e.notes!.map((n) => <li key={n}>{n}</li>)}
        </ul>
        {e.credit && <p className="mt-6 border-l-2 border-gold/60 pl-4 text-sm italic text-mute">{e.credit}</p>}
      </Section>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="mb-4 font-display text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

export default function Docs({ slug }: { slug: string }) {
  const live = entries.filter((e) => !e.soon);
  const e = live.find((x) => x.slug === slug) ?? live[0];
  return (
    <div className="lg:flex">
      <Sidebar slug={e.slug} />
      <ComponentPage key={e.slug} e={e} />
    </div>
  );
}
