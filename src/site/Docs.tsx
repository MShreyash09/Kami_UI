import { useEffect, useState } from "react";
import { entries, type Entry } from "./catalog";
import { demos } from "./demos";
import { ComponentNav, Header } from "./Layout";
import { Footer } from "./Footer";
import { MicIcon, toggleVoice } from "./VoiceDock";
import { AgentContext } from "./AgentContext";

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

function CodeBlock({ code, maxH = true }: { code: string; maxH?: boolean }) {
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

// Component sources are fetched when the Code tab opens, not shipped with the page.
const sources = import.meta.glob<string>("../registry/*.tsx", { query: "?raw", import: "default" });

function SourceBlock({ slug }: { slug: string }) {
  const [code, setCode] = useState<string>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    sources[`../registry/${slug}.tsx`]?.().then((c) => live && setCode(c), () => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [slug]);
  if (code !== undefined) return <CodeBlock code={code} />;
  return (
    <div role="status" className="grid h-[520px] place-items-center rounded-xl border border-line bg-ink-2 text-sm text-mute">
      {failed ? "Couldn't load the source. Check your connection and reopen this tab." : "Loading source…"}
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

const AGENT_CONTEXT = "Give context to the agent";
const SECTIONS = ["Preview", "Installation", AGENT_CONTEXT, "Usage", "Props", "Notes"];
const sectionId = (t: string) => `sec-${t.toLowerCase().replaceAll(" ", "-")}`;
// Hash links would fight the hash router, so the page outline scrolls instead of linking.
const jump = (t: string) => {
  window.dispatchEvent(new Event("kami:jump")); // the page drag stays off during the jump
  document.getElementById(sectionId(t))?.scrollIntoView({ behavior: "smooth", block: "start" });
};

function ComponentPage({ e }: { e: Entry }) {
  const cmd = `npx shadcn@latest add ${location.origin}/r/${e.slug}.json`;
  const Demo = demos[e.slug];
  const [transition, setTransition] = useState(true);
  // A demo can report the visitor's own design (Name Kanji), which then replaces the default Usage.
  const [custom, setCustom] = useState<string>();
  const usage = custom ?? e.usageFor?.(transition) ?? e.usage;
  const i = entries.indexOf(e);
  const prev = entries[i - 1];
  const next = entries[i + 1];

  return (
    <article className="min-w-0 flex-1 px-4 pb-10 pt-8 sm:px-6 lg:px-10 lg:pt-10">
      <p className="text-sm text-mute">
        <a href="#/components" className="hover:text-paper">Components</a>
        <span className="mx-2 text-line">/</span>
        <span>{e.category}</span>
      </p>
      <h1 data-drag="0.5" className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        {e.name}
        <span className="font-jp text-2xl text-gold sm:text-3xl">{e.jp}</span>
      </h1>
      <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-mute sm:text-lg">{e.description}</p>
      {e.say && (
        <button
          onClick={toggleVoice}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-line bg-ink-2 px-3.5 py-1.5 text-sm text-mute transition hover:border-sakura/60 hover:text-paper"
        >
          <MicIcon className="size-4 shrink-0 text-sakura" />
          <span>Voice: say <b className="text-paper">“{e.say}”</b></span>
        </button>
      )}

      <section id={sectionId("Preview")} className="mt-8 scroll-mt-24">
        <Tabs
          tabs={[
            {
              label: "Preview",
              content: (
                <div data-preview className="panel screentone relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-2xl bg-ink-2 p-4 sm:p-8">
                  <span aria-hidden className="pointer-events-none absolute right-3 top-3 font-jp text-lg font-extrabold text-paper/15 [writing-mode:vertical-rl]">
                    {e.jp}
                  </span>
                  <Demo transition={transition} setTransition={setTransition} setUsage={setCustom} />
                </div>
              ),
            },
            { label: "Code", content: <SourceBlock slug={e.slug} /> },
          ]}
        />
      </section>

      <Section title="Installation">
        <Tabs
          tabs={[
            { label: "CLI", content: <CopyCommand cmd={cmd} /> },
            {
              label: "Manual",
              content: (
                <ol className="list-decimal space-y-4 pl-5 text-sm text-mute">
                  {!!e.deps?.length && (
                    <li>
                      Install the dependencies.
                      <div className="mt-2"><CopyCommand cmd={`npm i ${e.deps!.join(" ")}`} /></div>
                    </li>
                  )}
                  <li>
                    Copy the source from the <b className="text-paper">Code</b> tab into{" "}
                    <code className="break-all text-paper">components/kami/{e.slug}.tsx</code>.
                  </li>
                </ol>
              ),
            },
          ]}
        />
      </Section>

      <Section title={AGENT_CONTEXT}>
        <AgentContext entry={{ ...e, usage }} />
      </Section>

      <Section title="Usage">
        <CodeBlock code={usage!} maxH={false} />
      </Section>

      <Section title="Props">
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-ink-2 text-xs text-mute">
              <tr>
                <th className="px-4 py-3 font-semibold">Prop</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Default</th>
                <th className="px-4 py-3 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody>
              {e.props!.map((p) => (
                <tr key={p.name} className="border-t border-line align-top">
                  <td className="px-4 py-3 font-mono text-sakura">{p.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-paper/80">{p.type}</td>
                  <td className="px-4 py-3 font-mono text-xs text-mute">{p.default ?? "—"}</td>
                  <td className="px-4 py-3 text-mute">{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Notes">
        <ul className="max-w-[70ch] list-disc space-y-2 pl-5 text-sm leading-relaxed text-mute">
          {e.notes!.map((n) => <li key={n}>{n}</li>)}
        </ul>
        {e.credit && <p className="mt-6 max-w-[70ch] border-l-2 border-gold/60 pl-4 text-sm italic text-mute">{e.credit}</p>}
      </Section>

      <nav aria-label="More components" className="mt-16 grid gap-4 sm:grid-cols-2">
        {prev ? <Pager e={prev} dir="Previous" /> : <span />}
        {next && <Pager e={next} dir="Next" />}
      </nav>
    </article>
  );
}

function Pager({ e, dir }: { e: Entry; dir: "Previous" | "Next" }) {
  return (
    <a href={`#/components/${e.slug}`} className={`panel panel-lift rounded-xl bg-ink-2 px-5 py-4 ${dir === "Next" ? "sm:text-right" : ""}`}>
      <span className="text-sm text-mute">{dir}</span>
      <span className="mt-1 block font-display text-lg font-bold">
        {e.name} <span className="font-jp text-base text-gold">{e.jp}</span>
      </span>
    </a>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section id={sectionId(title)} className="mt-14 scroll-mt-24">
      <h2 data-drag="0.5" className="mb-4 font-display text-2xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export default function Docs({ slug }: { slug: string }) {
  // App shows the 404 page for unknown slugs, so this always matches.
  const e = entries.find((x) => x.slug === slug)!;
  return (
    <>
      <Header slug={e.slug} docs />
      <div className="mx-auto flex max-w-[1400px]">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-line px-3 py-8 lg:block">
          <ComponentNav slug={e.slug} />
        </aside>
        <ComponentPage key={e.slug} e={e} />
        <aside className="sticky top-16 hidden h-fit w-52 shrink-0 py-10 pr-6 xl:block">
          <p className="mb-3 text-sm font-semibold">On this page</p>
          <ul className="space-y-1.5 border-l border-line text-sm text-mute">
            {SECTIONS.map((t) => (
              <li key={t}>
                <button onClick={() => jump(t)} className="-ml-px border-l border-transparent pl-4 text-left transition hover:border-sakura hover:text-paper">
                  {t}
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
      <Footer />
    </>
  );
}
