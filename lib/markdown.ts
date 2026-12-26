// Text versions of a guide: one to share, one to hand to a coding agent.
import { APPROVAL_LABEL, PATH_LABEL, WHO_LABEL, type Claim, type Guide } from "./types";

const cite = (c: Claim) => (c.source ? ` ([${c.status}](${c.source.url}))` : ` (${c.status})`);

export function guideToMarkdown(g: Guide): string {
  const parts = [
    `# ${g.appName}: getting your OAuth app ready`,
    `**${g.headline}**`,
    g.summary,
    [
      `- Covers: ${g.covers}`,
      `- Launch path: ${PATH_LABEL[g.path]}${g.approval ? `. ${g.approval.text}${cite(g.approval)}` : ""}`,
      `- Difficulty: ${g.difficulty}`,
      `- Hands-on time: ${g.handsOn.text}${cite(g.handsOn)}`,
      ...(g.customerLimit ? [`- Customer limit: ${g.customerLimit.text}${cite(g.customerLimit)}`] : []),
      `- Waiting time: ${g.waiting.text}${cite(g.waiting)}`,
      `- Cost to start: ${g.cost.text}${cite(g.cost)}`,
      ...(g.payWhen ? [`- When you pay: ${g.payWhen.text}${cite(g.payWhen)}`] : []),
      `- Last checked: ${g.lastChecked.slice(0, 10)}`,
    ].join("\n"),
    g.plans &&
      `## Customer limit and cost\n\n| Plan | Customer limit | Price | Approval needed |\n| --- | --- | --- | --- |\n${g.plans.rows
        .map((r) => `| ${[r.name, r.customers, r.price, APPROVAL_LABEL[r.approval]].map((c) => c.replaceAll("|", "/")).join(" | ")} |`)
        .join("\n")}\n\nFrom ${g.plans.source.url}`,
    `**Start here:** ${g.nextStep}`,
    `## Steps\n\n${g.steps
      .map((s, i) => `${i + 1}. **${s.title}** [${WHO_LABEL[s.who]}]\n   ${s.claim.text}${cite(s.claim)}${(s.extras ?? []).map((e) => `\n   - Easy to miss: ${e.text}${cite(e)}`).join("")}`)
      .join("\n")}`,
    g.requirements.length && `## What you need\n\n${g.requirements.map((r) => `- ${r.text}${cite(r)}`).join("\n")}`,
    g.blockers.length &&
      `## Likely blockers\n\n${g.blockers
        .map((b) => `- **${b.problem.text}**${cite(b.problem)}\n  What to do: ${b.fix}`)
        .join("\n")}`,
    g.unknowns.length && `## Not confirmed\n\n${g.unknowns.map((u) => `- ${u}`).join("\n")}`,
  ];
  return parts.filter(Boolean).join("\n\n") + "\n";
}

export function agentPrompt(g: Guide): string {
  return `Help me set up my own OAuth app with ${g.appName}. Use the guide below.

Do the steps marked "${WHO_LABEL.agent}" and prepare everything for "${WHO_LABEL.together}".
Stop and tell me when a step says "${WHO_LABEL.you}": I will sign in, accept terms, pay and submit myself.
Check anything marked unverified against ${g.appName}'s official docs before relying on it.
Never ask me to paste a client secret or password into this chat. Read secrets from environment variables.

First ask me: my product's name, what it does with ${g.appName} data, my callback URL, and whether outside customers will use it.

---

${guideToMarkdown(g)}`;
}
