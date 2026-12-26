// Helps the agent rely on current pages. Plain code, so it behaves the same way every time.
import type { Page } from "./tavily";

const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*";
const DATE = `(\\d{4}-\\d{2}-\\d{2}|${MONTH}\\.? \\d{1,2},? \\d{4}|\\d{1,2} ${MONTH}\\.?,? \\d{4})`;
const LABELLED = new RegExp(`(?:last (?:updated|modified|reviewed)|updated(?: on)?|published(?: on)?|date)[^\\p{L}\\p{N}]{0,12}(?:on )?${DATE}`, "iu");

// The date a page says it was updated, as YYYY-MM-DD. Many pages don't say, so this is often undefined.
export function pageDate(page: Pick<Page, "url" | "text">, now = new Date()): string | undefined {
  const inUrl = page.url.match(/\/(20\d{2})[/-](\d{2})(?:[/-](\d{2}))?(?:[/-]|$)/);
  const found = page.text.match(LABELLED)?.[1] ?? (inUrl ? `${inUrl[1]}-${inUrl[2]}-${inUrl[3] ?? "01"}` : undefined);
  if (!found) return undefined;
  const time = Date.parse(/^\d{4}-/.test(found) ? found : `${found.replace(/\bsept\b/i, "Sep")} UTC`);
  if (Number.isNaN(time) || time > now.getTime() + 86_400_000 || time < Date.UTC(2005, 0)) return undefined;
  return new Date(time).toISOString().slice(0, 10);
}

export const monthsOld = (date: string, now = new Date()) => (now.getTime() - Date.parse(date)) / (30.44 * 86_400_000);

export const isVideo = (url: string) => /^https:\/\/(www\.|m\.)?(youtube\.com\/watch|youtu\.be\/)/.test(url);

// Keep only videos that are really about connecting to this app.
export const usefulVideos = (pages: Page[], appName: string) =>
  pages.filter((p) => isVideo(p.url) && p.title.toLowerCase().includes(appName.toLowerCase()) && /oauth|api|integrat|developer|connect|app review|verification/i.test(p.title)).slice(0, 3);

// Where a provider usually keeps current developer prices: developer.xero.com/pricing and so on.
export function pricingAddresses(officialDomains: string[]): string[] {
  const hosts = officialDomains.map((d) => d.toLowerCase().replace(/^https?:\/\//, "").replace(/[/?#].*$/, "")).filter((h) => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h));
  const developer = hosts.filter((h) => /^(developers?|dev|api|docs)\./.test(h));
  const guessed = hosts.filter((h) => h.split(".").length === 2).flatMap((h) => [`developer.${h}`, `developers.${h}`]);
  return [...new Set([...developer, ...guessed])].slice(0, 4).map((h) => `https://${h}/pricing`);
}

// Pages most likely to hold current limits and prices.
export const mentionsLimits = (page: Page) =>
  /pricing|\/plans|limits|policy|faq/i.test(page.url) || /\b(installs?|connections?|accounts|tenants|users)\b[^.\n]{0,60}\b\d{1,6}\b|\b\d{1,6}\b[^.\n]{0,30}\b(installs|connections|accounts|tenants|users)\b/i.test(page.text);

// Higher is better. Official and current pages first, old and unofficial ones last.
export function pageScore(page: Page, official: boolean, now = new Date()): number {
  const path = page.url.toLowerCase();
  const date = pageDate(page, now);
  let score = official ? 10 : 0;
  if (official && /pricing|\/plans|limits/.test(path)) score += 4; // where current prices and limits live
  if (/legacy|deprecated|archive|\/v1\/|oauth-?1/.test(path) || /\b(legacy|deprecated|archived)\b/i.test(page.title)) score -= 6;
  if (/forum|community|blog/.test(path)) score -= 4; // posts are rarely kept up to date
  if (date) score += monthsOld(date, now) <= 18 ? 2 : -4;
  return score;
}
