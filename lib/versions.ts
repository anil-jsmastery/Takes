import "server-only";
import { asc, eq, inArray } from "drizzle-orm";
import { generations, getDb, type Take } from "@/db";

const MAX_STEPS = 50; // safety stop for very long edit chains

async function findTake(id: string): Promise<Take | undefined> {
  const [row] = await getDb().select().from(generations).where(eq(generations.id, id));
  return row;
}

/** The original video and every edit made from it, oldest first. Empty when the take doesn't exist. */
export async function loadVersions(takeId: string): Promise<Take[]> {
  let root = await findTake(takeId);
  if (!root) return [];
  for (let i = 0; i < MAX_STEPS && root.parentId; i++) {
    const parent = await findTake(root.parentId);
    if (!parent) break;
    root = parent;
  }

  const versions = [root];
  let level = [root.id];
  for (let i = 0; i < MAX_STEPS && level.length; i++) {
    const edits = await getDb().select().from(generations).where(inArray(generations.parentId, level)).orderBy(asc(generations.createdAt));
    versions.push(...edits);
    level = edits.map((t) => t.id);
  }
  return versions.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

/** The duration asked for, in seconds. An edit has none of its own, so it uses its original's. */
export async function secondsOf(take: Take): Promise<number | null> {
  let current: Take | undefined = take;
  for (let i = 0; i < MAX_STEPS && current; i++) {
    const seconds = Number(current.input.duration);
    if (seconds > 0) return seconds;
    current = current.parentId ? await findTake(current.parentId) : undefined;
  }
  return null;
}
