// Web search. Tavily also returns the text of each page, so we never fetch unknown sites ourselves.
export type Page = { url: string; title: string; text: string };

export async function search(query: string, preferDomains: string[] = []): Promise<Page[]> {
  const key = process.env.TAVILY_API_KEY;
  if (!key) throw new Error("TAVILY_API_KEY is missing");

  const res = await fetch(`${process.env.TAVILY_BASE_URL ?? "https://api.tavily.com"}/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      query,
      search_depth: "basic", // 1 credit
      include_raw_content: "markdown",
      max_results: 6,
      ...(preferDomains.length ? { include_domains: preferDomains, include_domains_mode: "prefer" } : {}),
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) throw new Error(`Web search failed (${res.status})`);

  const data = (await res.json()) as {
    results?: { url: string; title?: string; content?: string; raw_content?: string | null }[];
  };
  return (data.results ?? [])
    .filter((r) => /^https?:\/\//.test(r.url))
    .map((r) => ({ url: r.url, title: r.title || r.url, text: r.raw_content || r.content || "" }))
    .filter((p) => p.text.length > 80);
}

// Opens exact addresses, such as a provider's pricing page that search may have missed. Addresses that don't exist are skipped.
export async function openPages(urls: string[]): Promise<Page[]> {
  const key = process.env.TAVILY_API_KEY;
  if (!key || !urls.length) return [];
  try {
    const res = await fetch(`${process.env.TAVILY_BASE_URL ?? "https://api.tavily.com"}/extract`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ urls, extract_depth: "basic", format: "markdown" }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: { url: string; title?: string; raw_content?: string }[] };
    return (data.results ?? [])
      .map((r) => ({ url: r.url, title: r.title || new URL(r.url).hostname + new URL(r.url).pathname, text: r.raw_content ?? "" }))
      .filter((p) => p.text.length > 200);
  } catch {
    return []; // a bonus, never a reason to fail
  }
}
