export function normalise(text: string): string {
  return text
    .replace(/\]\([^)]*\)/g, "]")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function quoteIsOnPage(quote: string, pageText: string): boolean {
  const q = normalise(quote);
  if (q.length < 15) return false;
  return ` ${normalise(pageText)} `.includes(` ${q} `);
}

export const isForum = (url: string) => /^https?:\/\/([^/]*\.)?[^/.]*(forum|community)[^/.]*\./i.test(url);

export function isOfficial(url: string, officialDomains: string[]): boolean {
  if (isForum(url)) return false;
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return false;
  }
  return officialDomains.some((d) => {
    const domain = d.toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
    return domain.includes(".") && (host === domain || host.endsWith(`.${domain}`));
  });
}

export function limitLiftedByApproval(quote: string): boolean {
  return (
    /\d/.test(quote) &&
    /\b(until|before|prior to|unless|uncertified|unverified|unlisted|unapproved)\b/i.test(quote) &&
    /review|approv|verif|certif|listed|listing|publish/i.test(quote) &&
    /install|account|user|connection|customer|tenant|organi[sz]ation/i.test(quote)
  );
}

export function numbersAreOnPage(text: string, pageText: string): boolean {
  const numbers = (t: string) => t.replace(/(\d),(?=\d{3})/g, "$1").match(/\d+(\.\d+)?/g) ?? [];
  const onPage = new Set(numbers(pageText));
  return numbers(text).every((n) => onPage.has(n));
}

export const isCustomerLimit = (text: string) =>
  /\d|unlimited|no limit|one\b/i.test(text) && /install|account|user|connection|customer|tenant|organi[sz]ation|workspace/i.test(text) && !/\b(records?|requests?|calls?|rows?) (per|a|an|into|each)\b/i.test(text);

const OUTSIDERS = /\bany\b[^.]{0,20}(workspace|organi[sz]ation|account|company)|beyond your|outside (of )?your|external|other (compan|organi[sz]ation|workspace|account|customer)|\bcustomers\b/i;
export const isOptionalApproval = (text: string) =>
  !OUTSIDERS.test(text) &&
  ((/marketplace|directory|app store|listing|listed|gallery/i.test(text) && !/customers?\b|users?\b|accounts?\b|unlisted|external|install/i.test(text)) ||
  /\bif (you|your app|developers?)('d| would)? (want|wish|like|plan|choose|decide|intend)s?\b|\boptional(ly)?\b/i.test(text));

export function textAround(quote: string, pageText: string, reach = 300): string {
  const words = normalise(quote).split(" ").slice(0, 6);
  const at = pageText.search(new RegExp(words.join("[^\\p{L}\\p{N}]+"), "iu"));
  return at < 0 ? "" : pageText.slice(Math.max(0, at - reach), at + quote.length + reach);
}

const KEYWORDS =
  /oauth|redirect|callback|client id|client secret|review|approv|verif|scope|permission|publish|production|sandbox|partner|marketplace|developer (account|portal|console)|business days|weeks|pricing|plan|rate limit|installs?\b|connections|unlisted|unverified|certifi|up to \d+|limited to|pkce|code_verifier|response_type|must\b|required|machine learning|\bAI\b/gi;

export function relevantParts(pageText: string, maxChars: number): string {
  if (pageText.length <= maxChars) return pageText;
  const chunks: string[] = [];
  for (let i = 0; i < pageText.length; i += 900) chunks.push(pageText.slice(i, i + 900));
  return chunks
    .map((chunk, index) => ({ chunk, index, score: (chunk.match(KEYWORDS) ?? []).length + (index === 0 ? 3 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.floor(maxChars / 900))
    .sort((a, b) => a.index - b.index)
    .map((r) => r.chunk)
    .join("\n[...]\n");
}
