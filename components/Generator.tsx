"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SearchBox } from "./SearchBox";

const STEPS = [
  ["identify", "Identify the app"],
  ["search", "Read the docs"],
  ["write", "Write the guide"],
  ["check", "Check every fact"],
  ["save", "Save and share"],
] as const;

export function Generator({ app, refresh }: { app: string; refresh: boolean }) {
  const router = useRouter();
  const started = useRef(false);
  const [log, setLog] = useState<{ step: string; message: string }[]>([]);
  const [error, setError] = useState("");
  const current = log.at(-1)?.step ?? "identify";
  const currentIndex = STEPS.findIndex(([id]) => id === current);

  useEffect(() => {
    if (started.current) return; // React runs effects twice in development; only start one guide
    started.current = true;
    (async () => {
      let finished = false;
      const handle = (line: string) => {
        if (!line.trim()) return;
        const event = JSON.parse(line);
        if (event.type === "progress") setLog((l) => [...l, event]);
        if (event.type === "error") { finished = true; setError(event.message); }
        if (event.type === "done") { finished = true; router.replace(`/g/${event.slug}`); router.refresh(); }
      };
      try {
        const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ app, refresh }) });
        if (!res.ok || !res.body) throw new Error();
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += value;
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          lines.forEach(handle);
        }
        handle(buffer);
      } catch { /* handled below */ }
      if (!finished) setError("The connection dropped before the guide was ready. Please try again.");
    })();
  }, [app, refresh, router]);

  if (error)
    return (
      <section className="max-w-2xl">
        <h1 className="mb-3 text-4xl font-bold">This guide couldn&apos;t be written</h1>
        <p role="alert" className="mb-7 text-lg">{error}</p>
        <button onClick={() => window.location.reload()} className="mb-7 rounded-lg border border-ink bg-card px-4 py-2 font-semibold hover:bg-ink hover:text-paper">Try again</button>
        <SearchBox />
      </section>
    );

  return (
    <section className="max-w-2xl">
      <h1 className="text-4xl font-bold">Writing a guide for {app}</h1>
      <p className="mb-9 mt-3 text-lg text-soft">Keep this page open. You&apos;ll go straight to the guide when it&apos;s ready.</p>
      <ol className="space-y-6" aria-live="polite">
        {STEPS.map(([id, label], i) => {
          const state = i < currentIndex ? "done" : i === currentIndex ? "now" : "next";
          return (
            <li key={id} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-4">
              <span className={`mt-1.5 size-4 rounded-sm ${state === "done" ? "bg-go" : state === "now" ? "pulse bg-ink" : "border-2 border-line"}`} />
              <div>
                <p className={`text-lg font-semibold ${state === "next" ? "text-soft" : ""}`}>{label}{state === "done" && <span className="sr-only"> (done)</span>}</p>
                {log.filter((l) => l.step === id).map((l, n) => <p key={n} className="text-soft">{l.message}</p>)}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
