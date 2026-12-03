// People who built a custom component with the Kami MCP and agreed to be featured.
// Only add an entry after the author has said yes. Name, socials and "used on" are all their choice:
// leave out whatever they did not give. Never invent entries.
export interface Featured {
  component: string;
  jp?: string;
  description: string;
  /** The name they asked to be credited with. */
  author: string;
  /** Full https URLs, and only the ones the author chose to share. */
  socials?: { github?: string; x?: string; instagram?: string; linkedin?: string; youtube?: string; website?: string };
  /** A site where they use it. */
  usedOn?: string;
  /** Preview picture under public/featured/, e.g. "/featured/katana-progress.webp". */
  image?: string;
  imageAlt?: string;
  /** Registry slug, if it is installable from this site. */
  registry?: string;
  /** The GitHub issue it was submitted in. */
  issue?: string;
}

export const featured: Featured[] = [];

/** The only way an outbound link is built: https only, so javascript:, data: and http: never become links. */
export function safeUrl(url?: string): string | undefined {
  if (!url) return;
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.href : undefined;
  } catch {
    return;
  }
}

/** A preview image must live under /featured/. */
export const safeImage = (src?: string) => (src && /^\/featured\/[\w.-]+$/.test(src) ? src : undefined);
