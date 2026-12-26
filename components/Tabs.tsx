"use client";
import { useState, type KeyboardEvent, type ReactNode } from "react";

// Three buttons, one visible section. All sections stay in the page, so printing shows everything.
export function Tabs({ tabs }: { tabs: { label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const onKey = (e: KeyboardEvent) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    const next = (active + move + tabs.length) % tabs.length;
    setActive(next);
    document.getElementById(`tab-${next}`)?.focus();
  };
  return (
    <div className="mt-10">
      <div role="tablist" aria-label="Guide sections" onKeyDown={onKey} className="no-print grid gap-1 rounded-xl border border-line bg-card p-1 sm:grid-cols-3">
        {tabs.map((t, i) => (
          <button
            key={t.label} id={`tab-${i}`} role="tab" type="button" aria-selected={i === active} aria-controls={`panel-${i}`} tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`rounded-lg px-3 py-2.5 font-semibold ${i === active ? "bg-ink text-paper" : "text-soft hover:text-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <section key={t.label} id={`panel-${i}`} role="tabpanel" aria-labelledby={`tab-${i}`} hidden={i !== active} className="pt-6">{t.content}</section>
      ))}
    </div>
  );
}
