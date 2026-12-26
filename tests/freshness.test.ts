import test from "node:test";
import assert from "node:assert/strict";
import { pageDate, pageScore, pricingAddresses, usefulVideos } from "../lib/freshness.ts";

const now = new Date("2026-12-25T00:00:00Z");
const page = (url: string, text = "", title = "") => ({ url, text, title });

test("reads the date a page shows", () => {
  assert.equal(pageDate(page("https://a.com", "Sign in\nLast updated Sep 14, 2026\nGuide"), now), "2026-09-14");
  assert.equal(pageDate(page("https://a.com", "**Last modified:** 24 May 2021"), now), "2021-05-24");
  assert.equal(pageDate(page("https://a.com/changelog/2025/05/29/limits"), now), "2025-05-29");
});
test("ignores missing, unlabelled and impossible dates", () => {
  assert.equal(pageDate(page("https://a.com", "The change arrives on March 3, 2026."), now), undefined);
  assert.equal(pageDate(page("https://a.com", "Last updated: Jan 1, 2031"), now), undefined);
});
test("current official and pricing pages beat old ones", () => {
  const score = (p: ReturnType<typeof page>, official = true) => pageScore(p, official, now);
  assert.ok(score(page("https://a.com/pricing")) > score(page("https://a.com/docs/limits-guide", "Last updated May 1, 2021")));
  assert.ok(score(page("https://a.com/docs/oauth")) > score(page("https://a.com/legacy/oauth")));
  assert.ok(score(page("https://a.com/docs")) > score(page("https://other.com/pricing"), false));
});
test("keeps videos about connecting to this app only", () => {
  const v = (id: string, title: string) => page(`https://www.youtube.com/watch?v=${id}`, "", title);
  const kept = usefulVideos([v("1", "Xero OAuth 2.0 tutorial"), v("2", "Xero for beginners: invoices"), v("3", "Slack OAuth"), page("https://x.com/watch", "", "Xero OAuth")], "Xero");
  assert.deepEqual(kept.map((k) => k.title), ["Xero OAuth 2.0 tutorial"]);
});
test("guesses developer pricing pages from official domains only", () => {
  assert.deepEqual(pricingAddresses(["xero.com", "developer.xero.com"]), ["https://developer.xero.com/pricing", "https://developers.xero.com/pricing"]);
  assert.deepEqual(pricingAddresses(["not a domain", "localhost"]), []);
});
