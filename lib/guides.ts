import { cache } from "react";
import { curatedGuides, getCurated } from "./curated";
import { getSavedGuide } from "./db";

// The four examples also have a hand-written copy in code. The newer of the two is shown:
// a refresh replaces our copy, and our own later check replaces an older live guide. The copy also loads if the database is down.
// cache() avoids asking twice for one page view.
export const getGuide = cache(async (slug: string) => {
  const example = getCurated(slug);
  if (!example) return getSavedGuide(slug);
  const live = await getSavedGuide(example.slug).catch(() => null);
  return live && live.lastChecked > example.lastChecked ? live : example;
});

export const exampleGuides = () => Promise.all(curatedGuides.map(async (g) => (await getGuide(g.slug)) ?? g));
