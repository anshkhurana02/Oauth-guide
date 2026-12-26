"use client";
import { useRouter } from "next/navigation";
import { visits } from "./Sidebar";

// Goes to the previous page on this site. Someone who opened a shared link goes to the library instead.
export function BackButton() {
  const router = useRouter();
  return (
    <button
      onClick={() => (visits.count > 1 ? router.back() : router.push("/library"))}
      className="no-print mb-5 inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 font-semibold text-soft hover:border-ink hover:text-ink xl:absolute xl:left-6 xl:top-10 xl:mb-0"
    >
      <svg className="size-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M13 8H3m4.5-4.5L3 8l4.5 4.5" /></svg>
      Back
    </button>
  );
}
