import "server-only";
import { and, desc, eq, isNotNull, lt, sql } from "drizzle-orm";
import { generations, getDb } from "@/db";
import { modelLabels } from "./models";
import { secondsOf } from "./versions";

const PAGE_SIZE = 24;

// Only what a card shows. Request IDs, inputs and errors stay on the server.
export type ExploreVideo = { id: string; url: string; prompt: string | null; model: string; seconds: string | null; ratio: string | null; edited: boolean };
export type ExplorePage = { videos: ExploreVideo[]; next: string | null };

/** Finished videos that haven't expired, newest first. Pass the previous page's `next` to get older ones. */
export async function loadExplore(before?: string): Promise<ExplorePage> {
  const rows = await getDb()
    .select()
    .from(generations)
    .where(
      and(
        eq(generations.status, "completed"),
        isNotNull(generations.resultUrl),
        // MCP takes have no expiry date, so count 7 days from when they were made.
        sql`coalesce(${generations.expiresAt}, ${generations.createdAt} + interval '7 days') > now()`,
        before ? lt(generations.createdAt, new Date(before)) : undefined,
      ),
    )
    .orderBy(desc(generations.createdAt))
    .limit(PAGE_SIZE + 1); // one extra row tells us whether there is another page

  const nameFor = modelLabels();
  const page = rows.slice(0, PAGE_SIZE);
  const seconds = await Promise.all(page.map(secondsOf)); // an edit uses its original's duration
  return {
    videos: page.map((t, i) => ({
      id: t.id,
      url: t.resultUrl!,
      prompt: t.prompt,
      model: nameFor(t.model),
      seconds: seconds[i]?.toFixed(1) ?? null,
      ratio: typeof t.input.aspect_ratio === "string" ? t.input.aspect_ratio : null, // the card's shape until the video loads
      edited: t.parentId !== null,
    })),
    next: rows.length > PAGE_SIZE ? page[page.length - 1].createdAt.toISOString() : null,
  };
}
