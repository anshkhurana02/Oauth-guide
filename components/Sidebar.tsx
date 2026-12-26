"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// How many pages of this site have been opened in this tab. The Back button uses it.
export const visits = { count: 0, last: "" };

const icon = { className: "size-5 shrink-0 max-md:hidden", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", "aria-hidden": true } as const;
const ITEMS = [
  { href: "/", label: "Search", active: (p: string) => p === "/" || p === "/new", svg: <svg {...icon}><circle cx="9" cy="9" r="5.5" /><path d="M13.2 13.2 17 17" /></svg> },
  { href: "/library", label: "Library", active: (p: string) => p === "/library" || p.startsWith("/g/"), svg: <svg {...icon}><path d="M4 3.5v13M8 3.5v13M12 4l4 12.5" /></svg> },
  { href: "/how-it-works", label: "How it's checked", active: (p: string) => p === "/how-it-works", svg: <svg {...icon}><circle cx="10" cy="10" r="7" /><path d="m7 10.2 2.2 2.2L13.2 8" /></svg> },
];

// A column on the left on computers, a bar along the top on phones.
export function Sidebar() {
  const path = usePathname();
  useEffect(() => {
    if (visits.last !== path) {
      visits.last = path;
      visits.count++;
    }
  }, [path]);
  return (
    <header className="no-print border-b border-line px-4 py-3 md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:border-b-0 md:border-r md:px-3 md:py-6">
      <Link href="/" className="font-display text-lg font-bold md:px-3">OAuth Runway</Link>
      <nav aria-label="Main" className="mt-2 flex gap-1 md:mt-7 md:flex-col">
        {ITEMS.map((item) => {
          const active = item.active(path);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
              className={`flex items-center gap-2.5 rounded-lg whitespace-nowrap px-2.5 py-2 font-semibold max-md:text-sm md:px-3 ${active ? "bg-card text-ink" : "text-soft hover:text-ink"}`}>
              {item.svg}{item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
