import type { Guide } from "@/lib/types";

// The path from starting to launch. Solid = you're working. Striped = you're waiting on the provider.
export function Runway({ stages }: { stages: Guide["timeline"] }) {
  return (
    <div className="flex gap-1" aria-hidden>
      {stages.map((s, i) => <span key={i} className={`h-2 flex-1 rounded-sm ${s.kind === "wait" ? "stage-wait" : "stage-work"}`} />)}
    </div>
  );
}
