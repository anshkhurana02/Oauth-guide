import Link from "next/link";
import type { Guide } from "@/lib/types";
import { AppLogo } from "./AppLogo";
import { PathBadge } from "./Evidence";

export type CardData = Pick<Guide, "slug" | "appName" | "website" | "path" | "headline" | "origin"> & { facts: [label: string, value: string][]; updated: string; composioSlug?: string };

export function GuideCard({ card }: { card: CardData }) {
  return (
    <Link href={`/g/${card.slug}`} className="flex flex-col gap-3 rounded-xl border border-line bg-card p-5 hover:border-ink">
      <div className="flex items-center gap-3">
        <AppLogo name={card.appName} website={card.website} composioSlug={card.composioSlug} />
        <h3 className="text-2xl font-bold">{card.appName}</h3>
      </div>
      <div><PathBadge path={card.path} /></div>
      <p className="grow">{card.headline}</p>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-3 text-sm">
        {card.facts.map(([label, value]) => (
          <div key={label}><dt className="text-soft">{label}</dt><dd className="line-clamp-3 font-semibold">{value}</dd></div>
        ))}
      </dl>
      <p className="text-sm text-soft">{card.updated}</p>
    </Link>
  );
}
