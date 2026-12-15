import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ExploreGrid } from "@/components/explore-grid";
import { loadExplore } from "@/lib/explore";

export const metadata: Metadata = { title: "Explore · Takes", description: "Videos people made with Takes." };

export default function ExplorePage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">Explore</h1>
      <p className="mt-1 mb-8 text-sm text-muted-foreground">Every video made here, newest first. Videos disappear after about 7 days.</p>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading videos…</p>}>
        <FirstPage />
      </Suspense>
    </main>
  );
}

async function FirstPage() {
  await connection(); // read the newest videos on every visit
  return <ExploreGrid initial={await loadExplore()} />;
}
