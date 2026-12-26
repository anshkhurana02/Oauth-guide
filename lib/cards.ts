import type { CardData } from "@/components/GuideCard";
import { findIn, getComposioList } from "./composio";
import { costLine, type Guide } from "./types";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export async function toCards(guides: Guide[]): Promise<CardData[]> {
  const list = await getComposioList();
  return guides.map((g) => {
    const composio = findIn(list, g.appName, g.slug);
    return {
      slug: g.slug, appName: g.appName, website: g.website, path: g.path, headline: g.headline, origin: g.origin,
      facts: [["Hands-on work", g.handsOn.text], ["Customer limit", g.customerLimit?.text ?? "Not checked yet"], ["Waiting for approval", g.waiting.text], ["Cost", costLine(g)]],
      updated: `${g.origin === "curated" ? "Written" : "Last refreshed"} ${day(g.lastChecked)}`,
      composioSlug: "slug" in composio ? composio.slug : undefined,
    };
  });
}
