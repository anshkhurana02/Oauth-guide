// The browser calls this to look up or create a guide. Progress is sent back line by line while it works.
import { generateGuide, NotFoundError } from "@/lib/agent";
import { getCurated, isTested } from "@/lib/curated";
import { finishRun, getSavedGuide, saveGuide, startRun } from "@/lib/db";
import { toSlug } from "@/lib/slug";

export const maxDuration = 300; // seconds, the most Vercel's free plan allows
const REFRESH_AFTER_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const input = typeof body?.app === "string" ? body.app.trim().slice(0, 80) : "";
  const refresh = body?.refresh === true;
  const slug = toSlug(input);

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: object) => {
        try {
          controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        } catch {
          /* the visitor closed the page; keep going so the guide is still saved */
        }
      };
      let run: number | null = null;
      try {
        if (!slug) throw new NotFoundError("Type an app's name or website address.");
        const example = getCurated(slug);
        if (example && (!refresh || isTested(example))) return send({ type: "done", slug: example.slug });

        const saved = await getSavedGuide(example?.slug ?? slug);
        const fresh = saved && Date.now() - Date.parse(saved.lastChecked) < REFRESH_AFTER_MS;
        if (saved && (!refresh || fresh)) return send({ type: "done", slug });

        run = await startRun(input);
        if (run === null) {
          return send({ type: "error", message: "Today's limit for new guides has been reached. Saved guides still work, and new ones open up again within 24 hours." });
        }
        const written = await generateGuide(input, (step, message) => send({ type: "progress", step, message }));
        send({ type: "progress", step: "save", message: "Saving your guide" });
        // A refreshed example keeps its own address, whatever the AI calls the app.
        const guide = example ? { ...written, slug: example.slug, appName: example.appName, website: example.website } : written;
        await saveGuide(guide);
        await finishRun(run, "ready");
        send({ type: "done", slug: guide.slug });
      } catch (error) {
        const notFound = error instanceof NotFoundError;
        if (!notFound) console.error(error);
        if (run !== null) await finishRun(run, notFound ? "not_found" : "failed").catch(() => {});
        const known = error instanceof Error && /is missing$|free limit|could not complete|search failed/.test(error.message);
        send({ type: "error", message: notFound || known ? (error as Error).message : "Something went wrong while making this guide. Please try again." });
      } finally {
        try { controller.close(); } catch { /* already closed */ }
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
}
