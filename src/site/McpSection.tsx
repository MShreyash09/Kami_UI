import { CodeBlock, CopyCommand, Tabs } from "./ui";

// Always www: the apex domain redirects, and a redirect breaks POST requests to the MCP endpoint.
export const MCP_URL = "https://www.kamiui.me/api/mcp";

const cursorJson = `{ "mcpServers": { "kami": { "url": "${MCP_URL}" } } }`;
const vscodeJson = `{ "servers": { "kami": { "type": "http", "url": "${MCP_URL}" } } }`;

const Step = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
  <li className="flex gap-4">
    <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-edge bg-ink-3 font-mono text-sm font-bold">{n}</span>
    <div className="min-w-0 text-sm leading-relaxed text-mute">
      <p className="font-semibold text-paper">{title}</p>
      {children}
    </div>
  </li>
);

/** How to connect your own coding agent to Kami, build a custom component and send it in to be featured. */
export function McpSection() {
  return (
    <section id="mcp" aria-labelledby="mcp-title" className="mt-12 scroll-mt-20">
      <h3 id="mcp-title" className="flex items-baseline gap-3 font-display text-xl font-bold">
        Build your own with the Kami MCP <span className="font-jp text-base text-gold">創</span>
      </h3>
      <p className="mt-2 max-w-[65ch] text-mute">
        Connect Kami to your own AI coding agent. It reads the style guide and every component's source, then builds a custom component in the Kami style from your idea and reference images.
      </p>

      <div className="panel screentone mt-5 rounded-2xl bg-ink-2 p-4 sm:p-6">
        <Tabs
          tabs={[
            { label: "Claude Code", content: <CopyCommand cmd={`claude mcp add --transport http kami ${MCP_URL}`} /> },
            {
              label: "Cursor",
              content: (
                <div className="space-y-2">
                  <p className="text-sm text-mute">Add this to <code className="text-paper">.cursor/mcp.json</code>.</p>
                  <CodeBlock code={cursorJson} maxH={false} />
                </div>
              ),
            },
            {
              label: "VS Code",
              content: (
                <div className="space-y-2">
                  <p className="text-sm text-mute">Add this to <code className="text-paper">.vscode/mcp.json</code>. VS Code uses <code className="text-paper">servers</code> and needs the type.</p>
                  <CodeBlock code={vscodeJson} maxH={false} />
                </div>
              ),
            },
          ]}
        />

        <ol className="mt-6 space-y-5">
          <Step n={1} title="Connect">
            Pick your tool above and add the server. Nothing is installed and no account is needed.
          </Step>
          <Step n={2} title="Describe your component">
            Run the <code className="text-paper">create_kami_component</code> prompt (in Claude Code: <code className="break-all text-paper">/mcp__kami__create_kami_component</code>), or just ask in your own words and attach your references.
          </Step>
          <Step n={3} title="Submit it to be featured">
            Tell your agent you'd like it listed. It opens a pre-filled GitHub issue for review. See <a href="#/featured" className="text-sakura underline underline-offset-4">Featured</a> for how credit works.
          </Step>
        </ol>
      </div>
    </section>
  );
}
