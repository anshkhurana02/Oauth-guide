"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const GAP_MINUTES = 10; // the site rewrites a guide at most once in this time

export function GuideActions({ prompt, refresh }: { prompt: string; refresh?: { app: string; lastWritten: string } }) {
  const [message, setMessage] = useState("");
  const router = useRouter();
  const rewrite = () => {
    if (!refresh) return;
    const wait = Math.ceil(GAP_MINUTES - (Date.now() - Date.parse(refresh.lastWritten)) / 60_000);
    if (wait > 0) setMessage(`This guide was just written. You can refresh it in ${wait} ${wait === 1 ? "minute" : "minutes"}.`);
    else router.push(`/new?app=${encodeURIComponent(refresh.app)}&refresh=1`);
  };
  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(done);
    } catch {
      setMessage("Your browser blocked copying. Use the plain text version at the bottom.");
    }
  };
  return (
    <div className="no-print flex flex-wrap items-center gap-3">
      <button className="rounded-lg bg-ink px-4 py-2 font-semibold text-paper hover:bg-link" onClick={() => copy(prompt, "Copied. Paste it into your AI coding assistant.")}>
        Copy prompt for my AI assistant
      </button>
      <button className="rounded-lg border border-soft px-4 py-2 font-semibold hover:border-ink" onClick={() => copy(window.location.href, "Link copied.")}>
        Copy link
      </button>
      {refresh && (
        <button className="rounded-lg border border-soft px-4 py-2 font-semibold hover:border-ink" onClick={rewrite}>
          Refresh guide
        </button>
      )}
      <span role="status" className="text-go">{message}</span>
    </div>
  );
}
