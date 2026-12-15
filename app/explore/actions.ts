"use server";

import { loadExplore, type ExplorePage } from "@/lib/explore";

/** "Load more" on Explore: the 24 videos older than `before` (an ISO date). */
export async function loadMoreVideos(before: string): Promise<ExplorePage> {
  if (typeof before !== "string" || Number.isNaN(Date.parse(before))) return { videos: [], next: null };
  return loadExplore(before);
}
