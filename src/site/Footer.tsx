import { Logo, REPO } from "./Layout";
import { Scenery } from "./Scenery";

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden text-sm text-mute [contain-intrinsic-size:auto_680px] [content-visibility:auto]">
      <div className="relative z-10 mx-auto flex max-w-[1400px] flex-col gap-6 px-4 pt-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="flex flex-col gap-2">
          <Logo />
          <p>Free, open-source anime components for React. MIT licensed.</p>
        </div>
        <div className="flex items-center gap-5">
          <a href="#/components" className="hover:text-paper">Components</a>
          <a href="#/mcp" className="hover:text-paper">MCP</a>
          <a href="#/featured" className="hover:text-paper">Featured</a>
          <a href={REPO} target="_blank" rel="noreferrer" className="hover:text-paper">GitHub</a>
        </div>
      </div>
      <Scenery />
      <p className="absolute inset-x-0 bottom-4 z-10 text-center font-jp text-base text-white/85 [text-shadow:0_1px_6px_rgb(0_0_0/.6)]">神の領域へ。</p>
    </footer>
  );
}
