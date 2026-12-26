// Turns whatever someone types ("Trello", "https://trello.com/en") into one key: "trello".
const ALIASES: Record<string, string> = {
  "google-mail": "gmail",
  "google-gmail": "gmail",
  "gmail-api": "gmail",
  "slack-api": "slack",
  "linkedin-community-management": "linkedin",
  "linkedin-community-management-api": "linkedin",
};
const HOSTS: Record<string, string> = { "mail.google.com": "gmail" };
const TWO_PART_ENDINGS = new Set(["co.uk", "com.au", "co.in", "com.br", "co.jp", "co.nz"]);

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function toSlug(input: string): string {
  const raw = input.trim().toLowerCase();
  const looksLikeUrl = /^https?:\/\//.test(raw) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/.test(raw);
  if (looksLikeUrl) {
    try {
      const host = new URL(raw.startsWith("http") ? raw : `https://${raw}`).hostname;
      if (HOSTS[host]) return HOSTS[host];
      const parts = host.split(".");
      const cut = TWO_PART_ENDINGS.has(parts.slice(-2).join(".")) ? 3 : 2;
      return slugify(parts[Math.max(0, parts.length - cut)]);
    } catch {
      /* not a real URL, treat it as a name */
    }
  }
  const slug = slugify(raw);
  return ALIASES[slug] ?? slug;
}
