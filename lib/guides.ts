import { cache } from "react";
import { curatedGuides, getCurated, isTested } from "./curated";
import { getSavedGuide } from "./db";

export const getGuide = cache(async (slug: string) => {
  const example = getCurated(slug);
  if (!example) return getSavedGuide(slug);
  if (isTested(example)) return example;
  const live = await getSavedGuide(example.slug).catch(() => null);
  return live && live.lastChecked > example.lastChecked ? live : example;
});

export const exampleGuides = () => Promise.all(curatedGuides.map(async (g) => (await getGuide(g.slug)) ?? g));
