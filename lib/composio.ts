// Does Composio support this app? Read from Composio's own public list, refreshed once a day.
export type Composio =
  | { status: "managed" | "own_app"; slug: string; name: string; link: string }
  | { status: "not_listed" | "unknown" };

type Entry = { name: string; slug: string; managed: boolean };
export const COMPOSIO_LIST = "https://docs.composio.dev/toolkits/managed-auth";

// The page has two tables: apps where Composio provides the OAuth app, then apps where you bring your own.
export function parseList(markdown: string): Entry[] {
  const split = markdown.search(/^##\s+Bring your own/im);
  if (split < 0) return [];
  const rows = (text: string, managed: boolean) =>
    [...text.matchAll(/^\|\s*\[([^\]]+)\]\(\/toolkits\/([a-z0-9_-]+)(?:\.md)?\)/gim)].map((m) => ({ name: m[1], slug: m[2].toLowerCase(), managed }));
  return [...rows(markdown.slice(0, split), true), ...rows(markdown.slice(split), false)];
}

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

export function findIn(list: Entry[], appName: string, slug: string): Composio {
  if (!list.length) return { status: "unknown" };
  const wanted = [key(appName), key(slug)];
  const match =
    list.find((e) => wanted.includes(key(e.name)) || wanted.includes(key(e.slug))) ??
    list.find((e) => wanted.some((w) => key(e.slug) === `${w}mcp`));
  if (!match) return { status: "not_listed" };
  return {
    status: match.managed ? "managed" : "own_app",
    slug: match.slug,
    name: match.name,
    link: match.managed ? `https://composio.dev/toolkits/${match.slug}` : `https://docs.composio.dev/toolkits/${match.slug}`,
  };
}

export async function getComposioList(): Promise<Entry[]> {
  try {
    const res = await fetch(process.env.COMPOSIO_LIST_URL ?? `${COMPOSIO_LIST}.md`, { next: { revalidate: 86_400 }, signal: AbortSignal.timeout(6000) });
    return res.ok ? parseList(await res.text()) : [];
  } catch {
    return []; // shown as "couldn't check", never as "not supported"
  }
}
