// Saves finished guides in Neon (PostgreSQL). Without DATABASE_URL it uses memory, so you can still try the site.
import { neon } from "@neondatabase/serverless";
import type { Guide } from "./types";

const url = process.env.DATABASE_URL;
const sql = url ? neon(url) : null;

const store = globalThis as unknown as { __guides?: Map<string, Guide>; __runs?: number[] };
const memory = (store.__guides ??= new Map());
const runs = (store.__runs ??= []);

let ready: Promise<void> | null = null;
function setup(): Promise<void> {
  ready ??= (async () => {
    await sql!`CREATE TABLE IF NOT EXISTS guides (
      slug TEXT PRIMARY KEY,
      app_name TEXT NOT NULL,
      guide JSONB NOT NULL,
      last_checked TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
    await sql!`CREATE TABLE IF NOT EXISTS generation_runs (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      input TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'generating',
      started_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  })().catch((e) => {
    ready = null; // let the next request try again
    throw e;
  });
  return ready;
}

// Hyphens are ignored, so "google-calendar" and "googlecalendar" find the same guide.
export async function getSavedGuide(slug: string): Promise<Guide | null> {
  const key = slug.replaceAll("-", "");
  if (!sql) return [...memory.values()].find((g) => g.slug.replaceAll("-", "") === key) ?? null;
  await setup();
  const rows = await sql`SELECT guide FROM guides WHERE replace(slug, '-', '') = ${key} LIMIT 1`;
  return (rows[0]?.guide as Guide) ?? null;
}

export async function saveGuide(guide: Guide): Promise<void> {
  if (!sql) return void memory.set(guide.slug, guide);
  await setup();
  await sql`INSERT INTO guides (slug, app_name, guide, last_checked)
    VALUES (${guide.slug}, ${guide.appName}, ${JSON.stringify(guide)}::jsonb, ${guide.lastChecked})
    ON CONFLICT (slug) DO UPDATE
      SET app_name = EXCLUDED.app_name, guide = EXCLUDED.guide, last_checked = EXCLUDED.last_checked`;
}

export async function recentGuides(limit = 12): Promise<Guide[]> {
  if (!sql) return [...memory.values()].reverse().slice(0, limit);
  await setup();
  const rows = await sql`SELECT guide FROM guides ORDER BY last_checked DESC LIMIT ${limit}`;
  return rows.map((r) => r.guide as Guide);
}

// The site is public, so cap how many new guides it makes a day. Otherwise one visitor could use up the free limits.
export async function startRun(input: string): Promise<number | null> {
  const cap = Number(process.env.DAILY_GENERATION_LIMIT) || 30;
  if (!sql) {
    const dayAgo = Date.now() - 86_400_000;
    if (runs.filter((t) => t > dayAgo).length >= cap) return null;
    return runs.push(Date.now());
  }
  await setup();
  const [row] = await sql`SELECT count(*)::int AS n FROM generation_runs WHERE started_at > now() - interval '1 day'`;
  if (row.n >= cap) return null;
  const [run] = await sql`INSERT INTO generation_runs (input) VALUES (${input}) RETURNING id`;
  return Number(run.id);
}

export async function finishRun(id: number, status: "ready" | "failed" | "not_found"): Promise<void> {
  if (sql) await sql`UPDATE generation_runs SET status = ${status} WHERE id = ${id}`;
}
