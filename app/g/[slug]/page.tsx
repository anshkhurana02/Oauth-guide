import type { Metadata } from "next";
import Link from "next/link";
import { AppLogo } from "@/components/AppLogo";
import { BackButton } from "@/components/BackButton";
import { ComposioPanel } from "@/components/ComposioPanel";
import { Evidence, PathBadge } from "@/components/Evidence";
import { GuideActions } from "@/components/GuideActions";
import { SearchBox } from "@/components/SearchBox";
import { isTested } from "@/lib/curated";
import { findIn, getComposioList } from "@/lib/composio";
import { getGuide } from "@/lib/guides";
import { agentPrompt } from "@/lib/markdown";
import { Tabs } from "@/components/Tabs";
import { APPROVAL_LABEL, costLine, type Claim, type Guide, type Who } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = await getGuide((await params).slug).catch(() => null);
  return guide ? { title: `${guide.appName} OAuth app guide`, description: guide.summary } : { title: "Guide not found" };
}

const WHO: Record<Who, [string, string]> = {
  agent: ["AI can do this", "text-go"],
  together: ["AI drafts, you finish", "text-link"],
  you: ["You do this", "text-ink"],
};
const link = "text-link underline underline-offset-2";
const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const Chevron = () => (
  <svg className="chevron size-4 shrink-0 text-soft" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M6 3l5 5-5 5" /></svg>
);

// A row that opens when clicked. Keeps the page short without hiding anything for good.
function More({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="border-b border-line">
      <summary className="flex items-center justify-between gap-4 py-4"><h2 className="text-lg font-semibold">{title}</h2><Chevron /></summary>
      <div className="space-y-4 pb-6">{children}</div>
    </details>
  );
}

function reviewStatus(guide: Guide) {
  if (guide.humanReviewed) return "Checked by a person";
  if (isTested(guide)) return "Written from official docs, and set up for real by us";
  return guide.origin === "curated" ? "Written from official docs, not yet reviewed by a person" : "Written by the agent, not reviewed by a person";
}

// One question with its answer and proof.
function Answer({ question, claim, missing }: { question: string; claim?: Claim; missing: string }) {
  const found = claim && claim.status !== "unverified";
  return (
    <div>
      <h3 className="text-sm text-soft">{question}</h3>
      {found ? <p className="text-lg font-semibold">{claim.text} <Evidence claim={claim} /></p> : <p>{missing}</p>}
    </div>
  );
}

function Work({ guide }: { guide: Guide }) {
  return (
    <>
      {guide.requirements.length > 0 && (
        <div className="mb-8 border-t border-line">
          <More title="Before you start">
            <ul className="list-disc space-y-2 pl-5">{guide.requirements.map((r, i) => <li key={i}>{r.text} <Evidence claim={r} /></li>)}</ul>
          </More>
        </div>
      )}
      <p className="mb-3 mt-1 text-soft">Select a step for details. “AI” means an assistant such as Claude Code or Cursor.</p>
      <ol className="border-t border-line">
        {guide.steps.map((step, i) => (
          <li key={i} className="border-b border-line">
            <details open={i === 0}>
              <summary className="flex items-center gap-4 py-4">
                <span className="w-5 shrink-0 font-display font-bold text-soft">{i + 1}</span>
                <span className="flex grow flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <span className="text-sm font-semibold">
                    {step.claim.status === "unverified" && <span className="mr-3 text-wait">Unverified</span>}
                    <span className={WHO[step.who][1]}>{WHO[step.who][0]}</span>
                  </span>
                </span>
                <Chevron />
              </summary>
              <div className="space-y-2 pb-5 pl-9">
                <p>{step.claim.text} <Evidence claim={step.claim} /></p>
                {step.extras?.map((e, n) => <p key={n}><b className="text-wait">Easy to miss:</b> {e.text} <Evidence claim={e} /></p>)}
              </div>
            </details>
          </li>
        ))}
      </ol>
      <div className="mt-8 border-t border-line">
        {guide.blockers.length > 0 && (
          <More title="If you get stuck">
            {guide.blockers.map((b, i) => (
              <div key={i}>
                <p className="font-semibold">{b.problem.text} <Evidence claim={b.problem} /></p>
                <p className="mt-0.5 text-soft">{b.fix}</p>
              </div>
            ))}
          </More>
        )}
        {!!guide.resources?.length && (
          <More title="Videos and official docs">
            <ul className="space-y-2">
              {guide.resources.map((r) => (
                <li key={r.url}>
                  <span className="mr-2 text-sm text-soft">{r.kind === "video" ? "Video" : "Docs"}</span>
                  <a className={link} href={r.url} target="_blank" rel="noopener noreferrer nofollow">{r.title}</a>
                </li>
              ))}
            </ul>
            {guide.resources.some((r) => r.kind === "video") && <p className="text-sm text-soft">Videos can be out of date. We haven&apos;t checked what they show.</p>}
          </More>
        )}
      </div>
    </>
  );
}

const NEED_APPROVAL: Record<Guide["path"], string> = {
  self_serve: "No, you can launch without it",
  launch_small: "Not to start, but yes to grow",
  review_to_launch: "Yes, before a public launch",
  approval_first: "Yes, before you can build",
  no_public_oauth: "Outside developers can't register an app",
  unclear: "We couldn't confirm this",
};
const APPROVAL_WORDS = /\b(review|approv|verif(?!ication code)|certif|listing|marketplace)/i;

function Approval({ guide }: { guide: Guide }) {
  const related = [...guide.steps.flatMap((s) => [s.claim, ...(s.extras ?? [])]), ...guide.requirements, ...guide.blockers.map((b) => b.problem)]
    .filter((c) => c.status !== "unverified" && APPROVAL_WORDS.test(c.text) && c.text !== guide.approval?.text)
    .slice(0, 5);
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm text-soft">Do you need approval?</h3>
        <p className="text-lg font-semibold">{NEED_APPROVAL[guide.path]}</p>
        {guide.path === "unclear" ? (
          <p className="mt-1">None of the pages we read gives a clear answer. Ask {guide.appName}&apos;s support team before you set a launch date.</p>
        ) : (
          guide.approval && <p className="mt-1">{guide.approval.text} <Evidence claim={guide.approval} /></p>
        )}
      </div>
      <Answer question="How long does it take?" claim={guide.waiting} missing={`We found no reliable source for the waiting time. Ask ${guide.appName} before you promise customers a date.`} />
      {related.length > 0 && (
        <div>
          <h3 className="text-sm text-soft">What else the docs say about approval</h3>
          <ul className="mt-1 list-disc space-y-2 pl-5">{related.map((c, i) => <li key={i}>{c.text} <Evidence claim={c} /></li>)}</ul>
        </div>
      )}
      {guide.unknowns.length > 0 && (
        <div>
          <h3 className="text-sm text-soft">What we couldn&apos;t confirm</h3>
          <ul className="mt-1 list-disc space-y-2 pl-5">{guide.unknowns.map((u, i) => <li key={i}>{u}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

function Money({ guide }: { guide: Guide }) {
  const cell = "px-4 py-3 text-left align-top";
  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-3">
        <Answer question="Cost to start" claim={guide.cost} missing="Not stated in the pages we read." />
        <Answer question="When you start paying" claim={guide.payWhen} missing="Not stated in the pages we read." />
        <Answer question="Customer limit" claim={guide.customerLimit} missing="Not stated in the pages we read." />
      </div>
      {guide.plans ? (
        <div>
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[34rem]">
              <caption className="sr-only">{guide.appName} customer limits and prices</caption>
              <thead className="bg-card text-sm text-soft">
                <tr>{["Plan", "Customer limit", "Price", "Approval needed"].map((h) => <th key={h} scope="col" className={`${cell} font-normal`}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {guide.plans.rows.map((r, i) => (
                  <tr key={i} className="border-t border-line">
                    <th scope="row" className={`${cell} font-semibold`}>{r.name}</th>
                    <td className={cell}>{r.customers}</td>
                    <td className={cell}>{r.price}</td>
                    <td className={`${cell} ${r.approval === "yes" ? "font-semibold text-wait" : ""}`}>{APPROVAL_LABEL[r.approval]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-soft">From <a className={link} href={guide.plans.source.url} target="_blank" rel="noopener noreferrer nofollow">{guide.plans.source.title}</a>. Prices can change, so check there before you decide.</p>
        </div>
      ) : (
        <p className="text-soft">
          {guide.origin === "generated" && !guide.payWhen
            ? "This guide was saved before we added the plan table. Select “Refresh guide” above to get it."
            : `We found no plan table for ${guide.appName} in the pages we read.`}
        </p>
      )}
    </div>
  );
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = await getGuide(slug);
  if (!guide)
    return (
      <section className="max-w-2xl">
        <h1 className="mb-3 text-4xl font-bold">There&apos;s no guide here yet</h1>
        <p className="mb-6 text-lg text-soft">Search for the app and the agent will write one.</p>
        <SearchBox />
      </section>
    );

  const composio = findIn(await getComposioList(), guide.appName, guide.slug);
  const old = Date.now() - Date.parse(guide.lastChecked) > 30 * 86_400_000;
  const facts: [string, Claim][] = [
    ["Hands-on work", guide.handsOn],
    ["Customer limit", guide.customerLimit ?? { text: "Not checked yet", status: "unverified" }],
    ["Waiting for approval", guide.waiting],
    ["Cost", { ...guide.cost, text: costLine(guide) }],
  ];

  return (
    <article className="mx-auto max-w-3xl">
      <BackButton />

      {/* 1. Which app, and the verdict */}
      <div className="flex items-center gap-4 sm:gap-5">
        <AppLogo name={guide.appName} website={guide.website} composioSlug={"slug" in composio ? composio.slug : undefined} size={64} />
        <h1 className="text-4xl font-bold sm:text-6xl">{guide.appName}<span className="sr-only"> OAuth app guide</span></h1>
      </div>
      <div className="mt-5"><PathBadge path={guide.path} /></div>
      <p className="mt-3 font-display text-2xl font-semibold leading-snug">{guide.headline}</p>
      <p className="mt-2 text-lg text-soft">{guide.summary}</p>
      {guide.approval && <p className="mt-2">{guide.approval.text} <Evidence claim={guide.approval} /></p>}
      <ComposioPanel app={guide.appName} composio={composio} />

      {/* 2. The four facts */}
      <dl className="my-8 grid gap-5 border-y border-line py-5 sm:grid-cols-2">
        {facts.map(([label, claim]) => (
          <div key={label}>
            <dt className="text-sm text-soft">{label}</dt>
            <dd><span className="block font-semibold leading-snug">{claim.text}</span><Evidence claim={claim} /></dd>
          </div>
        ))}
      </dl>
      <GuideActions prompt={agentPrompt(guide)} refresh={isTested(guide) ? undefined : { app: guide.appName, lastWritten: guide.lastChecked }} />

      {/* 3. The details, one tab at a time */}
      <Tabs
        tabs={[
          { label: "Hands-on work", content: <Work guide={guide} /> },
          { label: "Waiting for approval", content: <Approval guide={guide} /> },
          { label: "Customer limit and cost", content: <Money guide={guide} /> },
        ]}
      />

      <footer className="mt-8 space-y-1 text-sm text-soft">
        <p>Covers: {guide.covers}</p>
        <p>
          {reviewStatus(guide)}. Last checked {date(guide.lastChecked)}.
          {old && <strong className="text-wait"> That&apos;s over 30 days ago, so rules may have changed.</strong>}
        </p>
        {guide.checks && <p>Fact-check: {guide.checks.supported} of {guide.checks.total} facts matched a source, {guide.checks.unverified} unverified, {guide.checks.removed} removed as wrong or off topic.</p>}
        <p className="no-print flex gap-5 pt-2">
          <Link className={link} href={`/g/${guide.slug}/guide.md`} prefetch={false}>Plain text version</Link>
        </p>
      </footer>
    </article>
  );
}
