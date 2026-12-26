import type { Metadata } from "next";
import { Library } from "@/components/Library";
import { toCards } from "@/lib/cards";
import { getCurated } from "@/lib/curated";
import { recentGuides } from "@/lib/db";
import { exampleGuides } from "@/lib/guides";

export const metadata: Metadata = { title: "Library" };
export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  let failed = false;
  const searched = await recentGuides(200).catch((e) => { console.error(e); failed = true; return []; });
  const examples = (await toCards(await exampleGuides())).map((c) => ({ ...c, origin: "curated" as const })); // keeps them in their own group
  const others = await toCards(searched.filter((g) => !getCurated(g.slug)));
  return (
    <>
      <h1 className="text-4xl font-bold">Library</h1>
      <p className="mb-6 mt-2 text-lg text-soft">Our example guides, plus every app that has been searched.</p>
      {failed && <p role="alert" className="mb-6 text-wait">Searched apps couldn&apos;t be loaded just now. Refresh to try again.</p>}
      <Library cards={[...examples, ...others]} />
    </>
  );
}
