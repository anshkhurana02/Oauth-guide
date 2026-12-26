import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Generator } from "@/components/Generator";
import { SearchBox } from "@/components/SearchBox";
import { getGuide } from "@/lib/guides";
import { toSlug } from "@/lib/slug";

export const metadata: Metadata = { title: "New guide", robots: { index: false } };

export default async function NewGuide({ searchParams }: { searchParams: Promise<{ app?: string | string[]; refresh?: string }> }) {
  const query = await searchParams;
  const app = String(query.app ?? "").trim().slice(0, 80);
  const refresh = query.refresh === "1";
  const slug = toSlug(app);
  if (!slug)
    return (
      <section className="max-w-2xl">
        <h1 className="mb-6 text-4xl font-bold">Which app do you want to connect?</h1>
        <SearchBox />
      </section>
    );
  if (!refresh && (await getGuide(slug).catch(() => null))) redirect(`/g/${slug}`);
  return <Generator app={app} refresh={refresh} key={app} />;
}
