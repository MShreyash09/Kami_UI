import { featured, safeImage, safeUrl, type Featured as Item } from "./featured";
import { Footer } from "./Footer";
import { Header, REPO } from "./Layout";
import { CopyCommand } from "./ui";

const SUBMIT = `${REPO}/issues/new?template=component-submission.yml`;
const SOCIALS = [
  ["github", "GitHub"],
  ["x", "X"],
  ["instagram", "Instagram"],
  ["linkedin", "LinkedIn"],
  ["youtube", "YouTube"],
  ["website", "Website"],
] as const;
const pill = "rounded-full border border-line px-3 py-1 text-xs text-paper/90 transition hover:border-sakura/60 hover:text-paper";
const external = { target: "_blank", rel: "noopener noreferrer nofollow" } as const;

function Card({ f }: { f: Item }) {
  const img = safeImage(f.image);
  const used = safeUrl(f.usedOn);
  const issue = safeUrl(f.issue);
  const links = SOCIALS.flatMap(([k, label]) => {
    const href = safeUrl(f.socials?.[k]);
    return href ? [{ k, label, href }] : [];
  });
  const slug = f.registry && /^[a-z0-9-]+$/.test(f.registry) ? f.registry : undefined;
  return (
    <article className="panel flex w-full flex-col overflow-hidden rounded-2xl bg-ink-2" data-drag="0.7">
      <div className="screentone relative grid aspect-video place-items-center overflow-hidden border-b-2 border-edge bg-ink-3">
        {img ? (
          <img src={img} alt={f.imageAlt ?? `${f.component} preview`} loading="lazy" decoding="async" className="size-full object-cover" />
        ) : (
          <span aria-hidden className="font-jp text-7xl font-extrabold text-paper/20">{f.jp ?? "神"}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-lg font-bold leading-tight">{f.component}</h2>
          {f.jp && <span className="shrink-0 font-jp text-xl font-extrabold text-gold">{f.jp}</span>}
        </div>
        <p className="text-sm leading-relaxed text-mute">{f.description}</p>
        <p className="text-sm">
          <span className="text-mute">by </span>
          <b>{f.author}</b>
        </p>
        {(links.length > 0 || used || issue) && (
          <ul className="flex flex-wrap gap-2">
            {links.map(({ k, label, href }) => (
              <li key={k}>
                <a href={href} {...external} aria-label={`${f.author} on ${label}`} className={pill}>{label}</a>
              </li>
            ))}
            {used && (
              <li>
                <a href={used} {...external} aria-label={`${f.component} in use on ${new URL(used).hostname}`} className={pill}>Used on {new URL(used).hostname}</a>
              </li>
            )}
            {issue && (
              <li>
                <a href={issue} {...external} className={pill}>Submission</a>
              </li>
            )}
          </ul>
        )}
        {slug && (
          <div className="mt-auto pt-1">
            <CopyCommand cmd={`npx shadcn@latest add ${location.origin}/r/${slug}.json`} />
          </div>
        )}
      </div>
    </article>
  );
}

function Invitation() {
  const steps = [
    ["Connect", "Add the Kami MCP to your coding agent."],
    ["Build", "Describe your component, attach references, and let your agent make it."],
    ["Submit", "Say you'd like it listed. Your agent opens a pre-filled GitHub issue."],
  ];
  return (
    <section aria-labelledby="first" className="panel screentone relative overflow-hidden rounded-2xl bg-ink-2 p-6 sm:p-10">
      <span aria-hidden className="pointer-events-none absolute right-4 top-3 hidden font-jp text-6xl font-extrabold text-paper/10 [writing-mode:vertical-rl] sm:block sm:text-8xl">一番</span>
      <h2 id="first" className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Be the first.</h2>
      <p className="mt-3 max-w-[60ch] text-mute">
        Nobody is featured yet. Build a component of your own with the Kami MCP and yours could be the first one here.
      </p>
      <ol className="mt-6 grid gap-4 sm:grid-cols-3">
        {steps.map(([t, d], i) => (
          <li key={t} className="rounded-xl border border-line bg-ink p-4">
            <span className="font-mono text-xs text-sakura">0{i + 1}</span>
            <p className="mt-1 font-semibold">{t}</p>
            <p className="mt-1 text-sm text-mute">{d}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href="#/mcp" className="panel panel-lift rounded-xl bg-sakura px-5 py-2.5 font-semibold text-white">Set up the MCP</a>
        <a href={SUBMIT} {...external} className="panel panel-lift rounded-xl bg-ink px-5 py-2.5 font-semibold">Submit your component</a>
      </div>
    </section>
  );
}

export default function FeaturedPage() {
  return (
    <>
      <Header active="featured" />
      <main className="mx-auto max-w-[1400px] px-4 pb-8 pt-12 sm:px-6 sm:pt-16">
        <h1 data-drag="0.5" className="flex flex-wrap items-baseline gap-x-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Featured <span className="font-jp text-2xl text-gold sm:text-3xl">殿堂</span>
        </h1>
        <p className="mt-4 max-w-[65ch] text-lg leading-relaxed text-mute">
          Custom components that people built with the Kami MCP. Every one is reviewed before it is listed.
        </p>

        <div className="mt-10">
          {featured.length ? (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((f) => (
                <li key={f.component + f.author} className="flex">
                  <Card f={f} />
                </li>
              ))}
            </ul>
          ) : (
            <Invitation />
          )}
        </div>

        <section aria-labelledby="how" className="mt-14 max-w-[70ch]">
          <h2 id="how" className="font-display text-2xl font-bold tracking-tight">How to be featured</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-mute">
            <li>Build your component with the <a href="#/mcp" className="text-sakura underline underline-offset-4">Kami MCP</a>, then ask your agent to submit it, or <a href={SUBMIT} {...external} className="text-sakura underline underline-offset-4">fill in the form</a> yourself.</li>
            <li>Every submission is reviewed first. Listed components run on other people's sites.</li>
            <li>Your name, social links and the site where you use it are all optional. Only what you choose to give is shown, and only if you tick the box to be featured.</li>
            <li>Want to be taken down later? <a href={`${REPO}/issues/new`} {...external} className="text-sakura underline underline-offset-4">Open an issue</a> asking to be removed, and your entry will be deleted.</li>
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
