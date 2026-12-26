export type EvidenceStatus = "tested" | "sourced" | "estimate" | "unverified";

export type Source = { url: string; title: string; official: boolean; updated?: string };

export type Claim = {
  text: string;
  status: EvidenceStatus;
  source?: Source;
  quote?: string;
  note?: string;
};

export type Plan = { name: string; customers: string; price: string; approval: "yes" | "no" | "not_stated" };

export type LaunchPath =
  | "self_serve"
  | "launch_small"
  | "review_to_launch"
  | "approval_first"
  | "no_public_oauth"
  | "unclear";

export type Who = "agent" | "you" | "together";

export type Guide = {
  slug: string;
  appName: string;
  website: string;
  covers: string;
  origin: "curated" | "generated";
  humanReviewed: boolean;
  lastChecked: string;

  path: LaunchPath;
  difficulty: "easy" | "medium" | "hard";
  headline: string;
  summary: string;
  nextStep: string;

  handsOn: Claim;
  customerLimit?: Claim;
  waiting: Claim;
  cost: Claim;
  payWhen?: Claim;
  plans?: { rows: Plan[]; source: Source };

  approval?: Claim;
  timeline?: { label: string; duration: string; kind: "work" | "wait" }[];
  steps: { title: string; who: Who; claim: Claim; extras?: Claim[] }[];
  requirements: Claim[];
  blockers: { problem: Claim; fix: string }[];
  unknowns: string[];
  resources?: { title: string; url: string; kind: "video" | "docs" }[];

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

export const costLine = (g: Pick<Guide, "cost" | "payWhen">) =>
  g.payWhen && g.payWhen.status !== "unverified" ? `${g.cost.text.replace(/\.$/, "")}. ${g.payWhen.text}` : g.cost.text;

export const WHO_LABEL: Record<Who, string> = {
  agent: "AI can do this",
  you: "You do this",
  together: "AI drafts, you finish",
};

export const APPROVAL_LABEL: Record<Plan["approval"], string> = { yes: "Yes", no: "No", not_stated: "Not stated" };
