// The four example guides. They live in code, not the database, so they always load.
//
// After YOU have checked a guide against its sources, set humanReviewed to true.
// After YOU have actually done a step, change its helper from sourced(...) to tested("what happened").
import type { Claim, Guide, Source } from "../types";

const CHECKED = "2026-12-24T00:00:00.000Z";
const src = (title: string, url: string): Source => ({ title, url, official: true });
const sourced = (source: Source, text: string): Claim => ({ text, status: "sourced", source });
const unverified = (text: string, note?: string): Claim => ({ text, status: "unverified", note });
const estimate = (text: string): Claim => ({ text, status: "estimate" });
const tested = (source: Source, text: string, note?: string): Claim => ({ text, status: "tested", source, note });

const N = {
  create: src("Notion: public integrations", "https://developers.notion.com/guides/connections-and-tokens/public-integrations/overview"),
  auth: src("Notion: authorization", "https://developers.notion.com/docs/authorization"),
};
const S = {
  distribution: src("Slack: distributing your app", "https://docs.slack.dev/app-management/distribution"),
  limits: src("Slack: limits for non-Marketplace apps", "https://docs.slack.dev/changelog/2025/05/29/rate-limit-changes-for-non-marketplace-apps"),
};
const G = {
  faq: src("Google: verification FAQ", "https://support.google.com/cloud/answer/13463817?hl=en"),
  restricted: src("Google: restricted scope verification", "https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification"),
  audience: src("Google: manage app audience", "https://support.google.com/cloud/answer/15549945?hl=en"),
};
const L = {
  review: src("LinkedIn: Community Management app review", "https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review"),
  tiers: src("LinkedIn: Community Management tiers", "https://learn.microsoft.com/en-us/linkedin/marketing/community-management/community-management-api-migration-guide"),
  apply: src("LinkedIn: Community Management API", "https://developer.linkedin.com/product-catalog/marketing/community-management-api"),
};

const base = { origin: "curated", humanReviewed: false, lastChecked: CHECKED } as const;

const notion: Guide = {
  ...base,
  slug: "notion",
  appName: "Notion",
  website: "https://www.notion.com",
  lastChecked: "2026-12-26T07:45:00.000Z", // the day we set it up for real
  covers: "Public OAuth connections that any workspace can install",
  path: "self_serve",
  difficulty: "easy",
  headline: "You can launch without waiting for anyone",
  summary: "Create a public connection, copy two credentials and go live. A security review only comes in if you want to be listed on Notion's Marketplace. We set one up for real in 13 minutes, with an AI filling in the form. Watch three choices when you create it: the workspace, who can install it, and the sign-in method.",
  nextStep: "Switch to the workspace you want to own this connection, then open https://app.notion.com/developers/connections.",
  handsOn: tested(N.create, "13 minutes, plus your code", "We created one connection and tested it once, with AI help, on 26 Dec 2026."),
  customerLimit: unverified("No limit found"),
  waiting: sourced(N.auth, "None"),
  cost: unverified("No fee found"),
  steps: [
    { title: "Pick the owning workspace", who: "you", claim: tested(N.create, "Whichever workspace you're in becomes the development workspace, and that can't be changed. Switch in the sidebar first.") },
    { title: "Create a new connection", who: "together", claim: tested(N.create, "In the Developer portal, choose New connection, name it, and set the authentication method to OAuth. The AI filled in the form. You accept Notion's Developer Terms by selecting Create connection."), extras: [{ text: "API token is selected by default. If you leave it, you get a connection for one workspace only.", status: "tested" }] },
    { title: "Add your redirect URI", who: "together", claim: tested(N.create, "The form asks for the address users return to after they approve. Your agent can tell you the right one from your code. Notion accepted http://localhost:3000/callback for testing.") },
    { title: "Set “Installable in” to Any workspace", who: "you", claim: tested(N.create, "Any workspace was already selected. This is fixed at creation. If you limit it to selected workspaces, you'll need a new connection to open it up.") },
    { title: "Choose capabilities and copy credentials", who: "you", claim: tested(N.create, "The Configuration tab holds the capabilities, client ID and client secret. Store the secret on your server.") },
    { title: "Build the callback and token exchange", who: "agent", claim: tested(N.auth, "Your server trades the returned code for a token, using the client ID and secret. The AI wrote a short test that did this and then called Notion's API.") },
  ],
  requirements: [
    sourced(N.create, "A Notion workspace to act as the development workspace"),
    sourced(N.create, "A connection name and a redirect URI"),
  ],
  blockers: [
    { problem: sourced(N.create, "You chose selected workspaces and now need any workspace."), fix: "Create a new connection with the right setting. The old one can't be converted." },
    { problem: sourced(N.create, "A teammate can't find or manage the connection."), fix: "Share the connection with them. Workspace owners don't get control automatically." },
    { problem: sourced(N.create, "You want a Marketplace listing."), fix: "Allow time for Notion's security review. You can launch while you wait, because listing is optional." },
  ],
  unknowns: ["How long the Marketplace security review takes", "What a customer in another workspace sees. We tested with our own workspace only"],
};

const slack: Guide = {
  ...base,
  slug: "slack",
  appName: "Slack",
  website: "https://slack.com",
  covers: "An app installed by other companies' workspaces",
  path: "self_serve",
  difficulty: "medium",
  headline: "Launching is easy. Reading messages at scale isn't.",
  summary: "You can switch on public distribution yourself by finishing a checklist. Slack's page mentions no review for this. But if you sell the app and it reads message history, staying off the Marketplace cuts you to one small request a minute. Decide on that before you build.",
  nextStep: "Write down whether your product reads channel history. That one answer decides if you need the Marketplace.",
  handsOn: estimate("2 to 4 hours to go live unlisted"),
  customerLimit: unverified("No limit found"),
  waiting: sourced(S.distribution, "No wait mentioned if unlisted. Marketplace review time isn't stated."),
  cost: unverified("No fee found"),
  steps: [
    { title: "Decide: unlisted or Marketplace", who: "you", claim: sourced(S.distribution, "Slack suggests unlisted for early pilots and the Marketplace for commercial distribution.") },
    { title: "List the fewest scopes you need", who: "agent", claim: sourced(S.distribution, "Some workspaces need an admin to approve apps, so ask only for permissions you use.") },
    { title: "Create the app", who: "you", claim: sourced(S.distribution, "Sign in and manage your app from api.slack.com/apps.") },
    { title: "Build the OAuth install flow", who: "agent", claim: sourced(S.distribution, "Each workspace goes through OAuth separately. Without that flow you can't get tokens for other workspaces.") },
    { title: "Serve every Slack-facing URL over HTTPS", who: "together", claim: sourced(S.distribution, "This covers redirect, interaction, options and event URLs.") },
    { title: "Activate public distribution", who: "you", claim: sourced(S.distribution, "Under Manage Distribution, complete the checklist, then select Activate Public Distribution.") },
    { title: "Submit to the Marketplace if history matters", who: "together", claim: sourced(S.limits, "Marketplace apps keep the higher limits. Your agent can draft the listing, and you submit it.") },
  ],
  requirements: [
    sourced(S.distribution, "HTTPS addresses for everything Slack calls"),
    sourced(S.distribution, "An OAuth flow that works one workspace at a time"),
    sourced(S.distribution, "A plan for onboarding people from many workspaces"),
  ],
  blockers: [
    { problem: sourced(S.limits, "History calls are capped at 1 request a minute and 15 messages each for commercial apps outside the Marketplace, if created or newly installed after 29 May 2025."), fix: "Apply for the Marketplace, or redesign to react to new messages instead of reading old ones." },
    { problem: sourced(S.distribution, "The Real-time Search API and Slack's MCP server aren't open to unlisted apps."), fix: "Don't plan features around them until you're listed." },
    { problem: sourced(S.distribution, "A customer's admin has to approve the install."), fix: "Send admins a short note listing each scope and why you need it. Your agent can write it." },
  ],
  unknowns: [
    "Whether installs made before 29 May 2025 are also capped. Slack's announcement says they aren't affected, but another Slack changelog page gives a 3 March 2026 date for them.",
    "Whether unlisted apps are ever reviewed. Slack's page describes a checklist and a button, but doesn't say \"no review\".",
    "How long Marketplace review takes",
  ],
};

const gmail: Guide = {
  ...base,
  slug: "gmail",
  appName: "Gmail",
  website: "https://mail.google.com",
  covers: "Apps that read users' email through restricted Gmail scopes",
  path: "review_to_launch",
  difficulty: "hard",
  headline: "Start today with test users, but plan weeks for launch",
  summary: "You can build and test straight away with up to 100 people. A public launch that reads email needs Google's verification, and usually a security assessment that repeats every year. Asking for less access is the best way to shorten this.",
  nextStep: "List each thing your product does with email and match it to the narrowest scope. Dropping a restricted scope can remove most of the work below.",
  handsOn: estimate("2 to 5 days"),
  customerLimit: sourced(G.faq, "100 new users until Google verifies you"),
  waiting: sourced(G.faq, "About 6 weeks, not guaranteed"),
  cost: sourced(G.faq, "Free from Google, but you may pay a security assessor"),
  steps: [
    { title: "Choose the narrowest scopes", who: "together", claim: sourced(G.restricted, "Google expects the least access each feature needs, and a reason why narrower scopes won't work.") },
    { title: "Run in Testing mode first", who: "you", claim: sourced(G.audience, "Add up to 100 test users by hand. Their approval expires after seven days, so expect to reconnect.") },
    { title: "Publish a home page and privacy policy", who: "together", claim: sourced(G.restricted, "Both must be public and on the same domain. The policy must explain how you access, use, store and share Google data.") },
    { title: "Prove you own the domain", who: "you", claim: sourced(G.restricted, "Do this in Google Search Console with an account that is an Owner or Editor of the Cloud project.") },
    { title: "Finish brand verification", who: "you", claim: sourced(G.restricted, "This comes before scope review. A passed check lasts 7 days, so publish within that window.") },
    { title: "Write the scope justifications", who: "agent", claim: sourced(G.restricted, "Explain how you use each restricted scope. Declare every scope on the Data Access page.") },
    { title: "Record the demo video", who: "you", claim: sourced(G.restricted, "Upload it to YouTube as Unlisted. Show the consent screen in English, the app name, the client ID in the address bar, and each scope in use.") },
    { title: "Submit, then answer emails quickly", who: "you", claim: sourced(G.restricted, "Google's Trust & Safety team may follow up by email. You can't edit branding during the review.") },
    { title: "Complete the security assessment", who: "you", claim: sourced(G.restricted, "Needed if restricted data passes through a server. A Google-approved assessor does it, at least every 12 months.") },
  ],
  requirements: [
    sourced(G.restricted, "A domain you own, verified in Search Console"),
    sourced(G.restricted, "A public home page that explains the app and links to the privacy policy"),
    sourced(G.restricted, "A working product to show in the video"),
    sourced(G.faq, "Budget for the assessor, repeated yearly"),
  ],
  blockers: [
    { problem: sourced(G.faq, "An unverified app stops at 100 new users for the life of the project, and that count can't be reset."), fix: "Use a separate Cloud project for testing, and apply well before you reach the cap." },
    { problem: sourced(G.audience, "Test users keep getting disconnected."), fix: "This is the seven-day limit in Testing mode, not a bug in your code." },
    { problem: unverified("You only need to send email, not read it."), fix: "Check whether a send-only scope avoids the restricted tier. If it does, the security assessment goes away." },
    { problem: sourced(G.restricted, "Every user is inside your own Google Workspace."), fix: "Set the app to Internal. It then needs no verification." },
  ],
  unknowns: [
    "How long it takes in practice. Google says about 6 weeks. Nango, a vendor that guides companies through it, says 5 to 20 days with good preparation.",
    "What an assessor will charge you",
  ],
};

const linkedin: Guide = {
  ...base,
  slug: "linkedin",
  appName: "LinkedIn",
  website: "https://www.linkedin.com",
  covers: "Community Management API, for posting and managing company Pages",
  path: "approval_first",
  difficulty: "hard",
  headline: "Without a registered company, stop here",
  summary: "LinkedIn approves you before you can use this API at all, and only accepts registered organizations with a commercial use. After that there's a second review for full production access. A rejection means starting again with a new app.",
  nextStep: "Check that you have a registered company, a work email on its domain, and a LinkedIn Page whose super admin can help. If one is missing, fix that first.",
  handsOn: estimate("1 to 2 days, plus your code"),
  customerLimit: sourced(L.review, "None until LinkedIn approves you"),
  waiting: sourced(L.review, "Two reviews, no times given"),
  cost: unverified("No fee found"),
  steps: [
    { title: "Check that your use is allowed", who: "agent", claim: sourced(L.review, "Compare your product with LinkedIn's restricted uses and API terms before applying.") },
    { title: "Create the app under your company Page", who: "you", claim: sourced(L.review, "A super admin of the Page must verify the app. Its name can't include “Linked” or “In”.") },
    { title: "Request the Development tier", who: "together", claim: sourced(L.apply, "In the app's Products tab, add Community Management API and complete the access form. Your agent can draft the answers.") },
    { title: "Build the full integration within limits", who: "agent", claim: sourced(L.tiers, "The Development tier allows 500 calls per app and 100 per member each day, for up to 12 months.") },
    { title: "Record the screen demo", who: "you", claim: sourced(L.review, "Show each use case you selected, including the OAuth approval, in a high-resolution file they can download.") },
    { title: "Request the Standard tier", who: "you", claim: sourced(L.review, "Send the recording, a product overview, the use case and test credentials for reviewers.") },
  ],
  requirements: [
    sourced(L.review, "A registered legal organization with a commercial use case"),
    sourced(L.review, "A verified business email. Personal addresses won't pass."),
    sourced(L.review, "Legal name, registered address, website and privacy policy"),
    sourced(L.review, "A LinkedIn Page and the help of its super admin"),
  ],
  blockers: [
    { problem: sourced(L.review, "You're an individual developer or student."), fix: "This API isn't open to you. Look at LinkedIn's self-serve products, or partner with a registered company." },
    { problem: sourced(L.review, "Your application was rejected."), fix: "Fix the reason first, then create a new app and apply again. You can't reapply with the old one." },
    { problem: sourced(L.tiers, "Development access runs out after 12 months."), fix: "Don't request it until you're ready to build." },
  ],
  unknowns: ["How long each review takes", "What each self-serve LinkedIn product allows. This guide covers one API only."],
};

export const curatedGuides: Guide[] = [notion, slack, gmail, linkedin];
export const getCurated = (slug: string) => curatedGuides.find((g) => g.slug === slug) ?? null;

// We did these steps for real. A refresh must not replace that evidence with an AI-written guide.
export const isTested = (g: Guide) => g.steps.some((s) => s.claim.status === "tested");
