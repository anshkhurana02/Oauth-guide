// Page readers often delete blank table cells, which slides values under the wrong plan.
// So we open the provider's page ourselves and write each value next to its column name.
import type { Plan } from "./types";

const text = (html: string) =>
  html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&lt;|&gt;/g, " ").replace(/\s+/g, " ").trim();

// "Certification | (blank) | (blank) | required" becomes "Certification: Starter = (blank); Core = (blank); Plus = required"
export function labelTables(html: string): string {
  const out: string[] = [];
  for (const [table] of html.matchAll(/<table[\s\S]*?<\/table>/gi)) {
    const rows = [...table.matchAll(/<tr[\s\S]*?<\/tr>/gi)].map(([row]) => [...row.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => text(c[1])));
    const columns = rows[0] ?? [];
    if (columns.length < 3) continue;
    for (const cells of rows.slice(1)) {
      if (cells.length !== columns.length) continue; // merged cells: can't tell which column is which, so say nothing
      out.push(`${cells[0]}: ${columns.slice(1).map((c, i) => `${c} = ${cells[i + 1] || "(blank)"}`).join("; ")}`);
    }
  }
  return out.join("\n");
}

// Only ever called with pages on the provider's own domains.
export async function readTables(url: string): Promise<string> {
  try {
    if (!url.startsWith("https://")) return "";
    const res = await fetch(url, { redirect: "error", headers: { Accept: "text/html" }, signal: AbortSignal.timeout(10_000) });
    if (!res.ok || !res.headers.get("content-type")?.includes("html")) return "";
    const html = await res.text();
    return html.length > 4_000_000 ? "" : labelTables(html).slice(0, 5000);
  } catch {
    return ""; // a bonus, never a reason to fail
  }
}

// Approval on a small plan but not on a bigger one means the columns slipped. Better to say nothing than to be wrong.
export function safeApprovals(rows: Plan[]): Plan[] {
  const slipped = rows.some((r, i) => r.approval === "yes" && rows.slice(i + 1).some((next) => next.approval !== "yes"));
  return slipped ? rows.map((r) => ({ ...r, approval: "not_stated" })) : rows;
}

// Reads "App Certification: Starter = (blank); Plus = required" with plain code, so approval never depends on an AI counting columns.
export function approvalFromTables(labelled: string, plan: string): Plan["approval"] | null {
  for (const line of labelled.split("\n")) {
    const [, name, values] = line.match(/^(.*?): (.*)$/) ?? [];
    if (!name || !/certif|app review|app approval|app verification/i.test(name) || !/= required|= yes/i.test(values)) continue;
    const cell = values.split("; ").map((v) => v.split(" = ")).find(([column]) => column.trim().toLowerCase() === plan.trim().toLowerCase())?.[1];
    if (cell === undefined) continue;
    if (/^(required|yes)/i.test(cell)) return "yes";
    if (/^(\(blank\)|no\b|not |n\/a|optional|-|–)/i.test(cell)) return "no";
  }
  return null;
}

// End-user subscription prices say nothing about apps. Only keep a table that shows customer limits or approval.
export const isAboutApps = (rows: Plan[]) => rows.some((r) => r.approval === "yes" || /\d|unlimited|no limit/i.test(r.customers));
