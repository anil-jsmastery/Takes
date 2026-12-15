import { Suspense } from "react";
import { connection } from "next/server";
import { Generator } from "@/components/generator";
import { isEditKind } from "@/lib/kinds";
import { loadPricedModels } from "@/lib/pricing";
import { toTakeJson } from "@/lib/take-json";
import { loadVersions } from "@/lib/versions";

type SearchParams = Promise<{ take?: string | string[] }>;

export default function LandingPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
      <h1 className="mb-10 text-center text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        Type a prompt. Get a video. Edit it with words.
      </h1>
      <Suspense fallback={<p className="text-center text-sm text-muted-foreground">Loading models and prices…</p>}>
        <GeneratorLoader searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

/** Loads the models with their prices, and the take in ?take=<id> with its versions. */
async function GeneratorLoader({ searchParams }: { searchParams: SearchParams }) {
  await connection(); // prices and takes are read per request, never at build time
  const { take } = await searchParams;
  const takeId = typeof take === "string" && /^[0-9a-f-]{36}$/i.test(take) ? take : null;
  const [models, versions] = await Promise.all([loadPricedModels(), takeId ? loadVersions(takeId) : []]);
  return (
    <Generator
      models={models.filter((m) => !isEditKind(m.kind))}
      editModels={models.filter((m) => isEditKind(m.kind))}
      initialVersions={versions.map(toTakeJson)}
      initialTakeId={takeId}
    />
  );
}
