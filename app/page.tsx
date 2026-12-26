import Link from "next/link";
import { GuideCard } from "@/components/GuideCard";
import { SearchBox } from "@/components/SearchBox";
import { toCards } from "@/lib/cards";
import { exampleGuides } from "@/lib/guides";

export const dynamic = "force-dynamic";

export default async function Home() {
  const cards = await toCards(await exampleGuides());
  return (
    <>
      <section className="max-w-3xl pb-12 pt-4 sm:pt-10">
        <h1 className="text-4xl font-bold sm:text-6xl">An hour, or six weeks? Know before you build.</h1>
        <p className="mb-7 mt-5 text-lg text-soft">
          Look up any app to see what it takes to set up your own OAuth app and get it approved. If we don&apos;t have a guide yet, an agent
          reads the provider&apos;s docs and writes one while you watch.
        </p>
        <SearchBox />
      </section>
      <section>
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="text-2xl font-bold">Start with these four</h2>
          <Link href="/library" className="font-semibold text-link underline underline-offset-4">See the full library</Link>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">{cards.map((c) => <GuideCard key={c.slug} card={c} />)}</div>
      </section>
    </>
  );
}
