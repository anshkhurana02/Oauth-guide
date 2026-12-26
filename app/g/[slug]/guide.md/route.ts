// Plain-text version of a guide, easy for AI agents to read: /g/slack/guide.md
import { getGuide } from "@/lib/guides";
import { guideToMarkdown } from "@/lib/markdown";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const guide = await getGuide((await params).slug);
  if (!guide) return new Response("Guide not found\n", { status: 404 });
  return new Response(guideToMarkdown(guide), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
