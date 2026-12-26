# OAuth Runway

Look up an app and see how to set up your own OAuth app with that provider: how hard it is, how long approval takes, what could block you, and which parts an AI agent can do.

- **Live site:** https://oauth-runway-phi.vercel.app
- **Example guides:** Notion (no approval), Slack (hidden limit), Gmail (long review), LinkedIn (approval before building)
- **Live generation:** type any app, or select **Refresh guide**, and an agent researches it and writes a guide while you watch

## Run it

You need Node.js 20.9 or newer.

1. `npm install`
2. Copy `.env.example`, name the copy `.env.local`, and fill in the three keys.
3. `npm run dev`, then open http://localhost:3000

The example guides work without keys. Live generation needs the Tavily and Gemini keys. Database tables are created automatically.

`npm test` checks the evidence rules.

## How live generation works

1. **Identify** the app and its provider's own websites. If it can't, it stops and says so.
2. **Search** for setup and approval pages, official pages first.
3. **Draft** the guide. Every fact must come with an exact quote. A second look finds missing details.
4. **Check.** Code confirms the quote is really on the page. A second AI pass checks that the quote supports the fact and that the page is about the right kind of app. "No approval needed" is shown only if a source says so.
5. **Save** the guide and give it a link.

Each new guide uses 7 or 8 Tavily credits and 5 or 6 Gemini requests.

| Part | Where |
|---|---|
| The agent's steps | `lib/agent.ts` |
| Quote checking | `lib/evidence.ts` |
| Example guides | `lib/curated/index.ts` |
| AI model | `lib/gemini.ts` |
| Preferring current pages | `lib/freshness.ts` |
| Composio support check | `lib/composio.ts` |
| Reading plan tables | `lib/tables.ts` |
| Notion setup test | `scripts/test-notion.mjs` |
| Database | `lib/db.ts` |
| Pages | `app/` |

## Key decisions

- **Four contrasting examples, not 100 guides.** Each shows a different kind of difficulty.
- **Hands-on time and waiting time are separate.** They affect a launch plan in different ways.
- **Testing led to two metrics: customer limit (new) and cost (expanded).** Setup steps alone missed what happens when a product grows. Where the docs say so, guides now show how many customers you can have before approval, what it costs to start, and when payment begins.
- **Every fact carries a label:** tested, sourced, our estimate or unverified. A wrong timeline is worse than an honest gap.
- **Quotes are checked by code, not only by AI.** A model can invent a quote, but it can't make that quote appear on the page.
- **Fixed steps, not a free-roaming agent.** This is easier to debug, and its cost is predictable.
- **Every step says who does it.** Agents can draft and research. People must sign in, accept terms and prove identity.
- **Composio support comes first.** The best answer is sometimes "you don't need your own app". Support is read from Composio's public list, never guessed.
- **Example guides have a hand-written copy in code.** The newer of the hand-written and live versions is shown. The copy still loads if the database is down. The tested Notion guide can't be replaced by a refresh.

## What was checked

| Finding | What I did |
|---|---|
| Slack's announcement says older installs aren't affected by the 2025 limits. Its deprecations page gives a March 2026 date for them. | Shown as unresolved |
| Google says about 6 weeks for restricted scopes. Nango, a vendor, says 5 to 20 days with preparation. | Led with Google, noted the other |
| LinkedIn gives no review time | Said so instead of guessing |
| Notion set up for real | It took 13 minutes. Opening the page and filling in the form can be automated. Signing in, accepting the terms and handling the secret need a person. `scripts/test-notion.mjs` then completed the OAuth flow and made an API call. The wrong sign-in method is selected by default, so we added a warning. `http://localhost` works as a redirect address. |
| 30 facts across six live guides (Calendly, Airtable, HubSpot, Xero, Zoom, Trello), checked before and after fixes | Correct went from 17 to 21, partly correct from 5 to 9, wrong from 5 to 0, and "can't tell" from 3 to 0. |
| Two apps we had never tried: Dropbox and Asana | Dropbox was right, including its 50 and 500 user limits. Asana's guide said the docs were unclear on approval, but they ask for a review before other workspaces use the app. One of our own rules hid that. After the fix, the summary says so, though one line under it still mentions only the public directory. |
| Why the first round had errors | The agent mixed up creating an app with launching it, read pages about the wrong kind of app, and used out-of-date limits. All three are fixed in code. |
| 15 facts in the Gmail, Slack and LinkedIn examples | 13 correct, 2 partly correct (both Slack, now fixed). |

## Limitations

- Each rewrite can drop details. Five facts that were right in the first check were missing or incomplete in the second.
- The six test apps are the ones we fixed problems on, so new apps may do worse.
- The agent reads public pages. It can't see screens behind a login, and it doesn't register apps.
- A quote can be real but out of date. The agent prefers newer and pricing pages, but many pages show no date.
- The AI decides which sites are official, and it can be wrong.
- There are no accounts, so the library shows what everyone has searched.
- Free limits apply, so new guides are capped at 30 a day by default.
- If generation is interrupted, it starts again from the beginning.
