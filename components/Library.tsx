"use client";
import { useState } from "react";
import { GuideCard, type CardData } from "./GuideCard";

export function Library({ cards }: { cards: CardData[] }) {
  const [text, setText] = useState("");
  const query = text.trim();
  const shown = cards.filter((c) => c.appName.toLowerCase().includes(query.toLowerCase()));
  const groups = [
    ["Example guides", shown.filter((c) => c.origin === "curated")],
    ["Searched apps", shown.filter((c) => c.origin === "generated")],
  ] as const;
  return (
    <>
      <label htmlFor="filter" className="sr-only">Filter the library</label>
      <input id="filter" value={text} onChange={(e) => setText(e.target.value)} placeholder="Filter by app name" autoComplete="off"
        className="w-full max-w-md rounded-lg border border-soft bg-card px-4 py-2.5 placeholder:text-soft" />
      {groups.map(([title, items]) => items.length > 0 && (
        <section key={title} className="mt-9">
          <h2 className="mb-4 text-xl font-bold">{title} <span className="font-normal text-soft">{items.length}</span></h2>
          <div className="grid gap-4 lg:grid-cols-2">{items.map((c) => <GuideCard key={c.slug} card={c} />)}</div>
        </section>
      ))}
      {shown.length === 0 && (
        <p className="mt-9 text-lg">
          No guide for “{query}” yet.{" "}
          <a className="font-semibold text-link underline underline-offset-4" href={`/new?app=${encodeURIComponent(query)}`}>Write one now</a>
        </p>
      )}
    </>
  );
}
