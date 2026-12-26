import test from "node:test";
import assert from "node:assert/strict";
import { isCustomerLimit, isOfficial, isOptionalApproval, limitLiftedByApproval, numbersAreOnPage, quoteIsOnPage, relevantParts, textAround } from "../lib/evidence.ts";
import { toSlug } from "../lib/slug.ts";

test("a real quote passes, even with different formatting", () => {
  assert.ok(quoteIsOnPage("must be reviewed before launch", "Apps **must be reviewed**\nbefore [launch](https://x.y)."));
});
test("an invented or very short quote fails", () => {
  assert.equal(quoteIsOnPage("approval takes 3 business days", "Approval is needed."), false);
  assert.equal(quoteIsOnPage("Approval", "Approval is needed."), false);
  assert.equal(quoteIsOnPage("", "Approval is needed."), false);
});
test("look-alike domains are not official", () => {
  assert.ok(isOfficial("https://developer.atlassian.com/x", ["atlassian.com"]));
  assert.equal(isOfficial("https://notatlassian.com", ["atlassian.com"]), false);
  assert.equal(isOfficial("https://evil.com/atlassian.com", ["atlassian.com"]), false);
  assert.equal(isOfficial("https://evil.com", ["com"]), false);
});
test("names and links become the same key", () => {
  for (const s of ["Trello", "trello.com", "https://www.trello.com/en", " TRELLO "]) assert.equal(toSlug(s), "trello");
  assert.equal(toSlug("https://mail.google.com"), "gmail");
  assert.equal(toSlug("bbc.co.uk"), "bbc");
  assert.equal(toSlug("!!!"), "");
});
test("long pages are cut to the useful parts", () => {
  const out = relevantParts("x ".repeat(5000) + "OAuth review approval" + " y".repeat(5000), 3000);
  assert.ok(out.includes("OAuth") && out.length < 3200);
});
test("finds the text around a quote, even across formatting", () => {
  const page = "Server-to-server apps only. The **account ID** and client secret open your own account.";
  assert.ok(textAround("account ID and client secret", page).startsWith("Server-to-server"));
  assert.equal(textAround("not on this page at all", page), "");
});
test("a customer limit that approval lifts is recognised, a rate limit is not", () => {
  assert.ok(limitLiftedByApproval("Until your app is reviewed, you'll be limited to 25 installs"));
  assert.ok(limitLiftedByApproval("OAuth apps prior to listing can be installed in up to 25 accounts"));
  assert.equal(limitLiftedByApproval("Each user is limited to 60 calls per minute"), false);
  assert.equal(limitLiftedByApproval("Your app must be reviewed before launch"), false);
});

test("a table row with a number that isn't on the page is caught", () => {
  const page = "Starter 5 connections, no charge. Plus 1,000 connections, $245 AUD";
  assert.equal(numbersAreOnPage("Plus 1000 connections $245", page), true);
  assert.equal(numbersAreOnPage("Plus 1000 connections $254", page), false);
});

test("only limits on customers count as a customer limit", () => {
  assert.equal(isCustomerLimit("Databricks sync can sync up to 100,000 records into Airtable."), false);
  assert.equal(isCustomerLimit("Apps are capped at 25 installs until listed"), true);
  assert.equal(isCustomerLimit("Starter apps support 5 connections, Enterprise has no limit"), true);
});

test("a forum post is not an official page", () => {
  assert.equal(isOfficial("https://devforum.zoom.us/t/review-time/1", ["zoom.us"]), false);
  assert.equal(isOfficial("https://developers.zoom.us/docs", ["zoom.us"]), true);
});

test("approval for an optional listing doesn't count as approval to launch", () => {
  assert.equal(isOptionalApproval("Approval is required if you want to share your Power-Up in the marketplace."), true);
  assert.equal(isOptionalApproval("Trello requires you to submit your Power-Up to share it in the marketplace."), true);
  assert.equal(isOptionalApproval("You only need to submit your app if you intend to make it available to users in any Asana workspace, beyond your own organization."), false);
  assert.equal(isOptionalApproval("Submit your app for review only if you intend to make it available to users beyond your workspace or directory. You only need to submit your app if you intend to:"), false);
  assert.equal(isOptionalApproval("App approval is required if you want to share your Power-Up in the marketplace for millions of users."), true);
  assert.equal(isOptionalApproval("External apps must undergo a Marketplace review before external users can access them."), false);
});
