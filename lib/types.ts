// The shape of a guide. Every page, the database and the agent all use this.

// How much should a reader trust a statement?
//  tested     - a person actually did it
//  sourced    - a page we link to says so
//  estimate   - our own judgement, not a provider promise
//  unverified - we could not confirm it
export type EvidenceStatus = "tested" | "sourced" | "estimate" | "unverified";

export type Source = { url: string; title: string; official: boolean; updated?: string }; // updated = the date the page itself shows

export type Claim = {
  text: string;
  status: EvidenceStatus;
  source?: Source;
  quote?: string; // the words on the page that back this up
  note?: string;
};

// One row of the limits and prices table, copied from the provider's page.
export type Plan = { name: string; customers: string; price: string; approval: "yes" | "no" | "not_stated" };

// The big question: can I launch, and what stands in the way?
export type LaunchPath =
  | "self_serve" // no approval needed to launch
  | "launch_small" // works for a limited number of customers, then needs approval
  | "review_to_launch" // build now, get reviewed before going public
  | "approval_first" // must be approved before you can really build
  | "no_public_oauth" // no way for an outside developer to register an app
  | "unclear"; // the evidence was not good enough to say

export type Who = "agent" | "you" | "together";

export type Guide = {
  slug: string;
  appName: string;
  website: string;
  covers: string; // which product or access level this guide is about
  origin: "curated" | "generated";
  humanReviewed: boolean;
  lastChecked: string; // ISO date

  path: LaunchPath;
  difficulty: "easy" | "medium" | "hard";
  headline: string;
  summary: string;
  nextStep: string;

  handsOn: Claim;
  customerLimit?: Claim; // how many customers before approval or payment. Older saved guides lack it
  waiting: Claim;
  cost: Claim; // what it costs to start
  payWhen?: Claim; // when payment begins. Older saved guides lack it
  plans?: { rows: Plan[]; source: Source };

  approval?: Claim; // the proof behind the badge
  timeline?: { label: string; duration: string; kind: "work" | "wait" }[];
  steps: { title: string; who: Who; claim: Claim; extras?: Claim[] }[];
  requirements: Claim[];
  blockers: { problem: Claim; fix: string }[];
  unknowns: string[];
  resources?: { title: string; url: string; kind: "video" | "docs" }[]; // further reading, not proof

  // What the fact-check did. Shown to readers so they can judge the guide.
  checks?: { total: number; supported: number; unverified: number; removed: number };
};

export const PATH_LABEL: Record<LaunchPath, string> = {
  self_serve: "No approval needed to launch",
  launch_small: "Launch small, approval to grow",
  review_to_launch: "Build now, review before public launch",
  approval_first: "Approval needed before you can build",
  no_public_oauth: "No public OAuth registration found",
  unclear: "Not enough evidence to say",
};

// One line for cards: "Free to start. You pay after 5 connections."
export const costLine = (g: Pick<Guide, "cost" | "payWhen">) =>
  g.payWhen && g.payWhen.status !== "unverified" ? `${g.cost.text.replace(/\.$/, "")}. ${g.payWhen.text}` : g.cost.text;

export const WHO_LABEL: Record<Who, string> = {
  agent: "AI can do this",
  you: "You do this",
  together: "AI drafts, you finish",
};

export const APPROVAL_LABEL: Record<Plan["approval"], string> = { yes: "Yes", no: "No", not_stated: "Not stated" };
