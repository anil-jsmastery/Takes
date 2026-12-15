import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { and, desc, eq, gt, isNotNull } from "drizzle-orm";
import { Gallery } from "@/components/gallery";
import { Studio } from "@/components/studio";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { generations, getDb } from "@/db";
import { isAdmin, signedInUserId } from "@/lib/auth";
import { publicMaxSeconds } from "@/lib/limits";
import { loadModels } from "@/lib/models";
import { toPublicModel } from "@/lib/public-model";
import { toTakeJson } from "@/lib/take-json";

export const metadata: Metadata = { title: "Lab · Takes" };

type SearchParams = Promise<{ take?: string; page?: string }>;

export default function LabPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense>
      <AdminLab searchParams={searchParams} />
    </Suspense>
  );
}

/** Only for TAKES_ADMIN_EMAILS. Nothing below is loaded until this check has passed. */
async function AdminLab({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin(await signedInUserId()))) notFound();
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Lab</h1>
        <p className="text-sm text-muted-foreground">Higgsfield API + MCP test bench</p>
      </header>

      {/* Two columns on wide screens, stacked on phones. */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>New take</CardTitle>
            <CardDescription>Pick a model; the form builds itself from its schema.</CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
              <StudioLoader searchParams={searchParams} />
            </Suspense>
          </CardContent>
        </Card>

        <Card>
          <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading takes…</p>}>
            <Gallery searchParams={searchParams} />
          </Suspense>
        </Card>
      </div>
    </main>
  );
}

/** Reads ?take=<id> so a reload picks up the take that was running. */
async function StudioLoader({ searchParams }: { searchParams: Promise<{ take?: string }> }) {
  await connection(); // takes are read per request, never while prerendering
  const { take: takeId } = await searchParams;
  let initialTake = null;
  if (takeId && /^[0-9a-f-]{36}$/i.test(takeId)) {
    const [row] = await getDb().select().from(generations).where(eq(generations.id, takeId));
    if (row) initialTake = toTakeJson(row);
  }
  // Finished takes still on Higgsfield's CDN can feed video inputs (extend, edit, motion).
  const finished = await getDb()
    .select({ id: generations.id, url: generations.resultUrl, prompt: generations.prompt })
    .from(generations)
    .where(and(eq(generations.status, "completed"), isNotNull(generations.resultUrl), gt(generations.expiresAt, new Date())))
    .orderBy(desc(generations.createdAt))
    .limit(24);
  const finishedTakes = finished.map((t) => ({ id: t.id, url: t.url!, prompt: t.prompt }));

  // The lab has the same limits as the landing page, so its form shows only what the server accepts.
  const models = loadModels().map((m) => toPublicModel(m, publicMaxSeconds()));
  return <Studio models={models} initialTake={initialTake} finishedTakes={finishedTakes} />;
}
