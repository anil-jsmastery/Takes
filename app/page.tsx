import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { Studio } from "@/components/studio";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { generations, getDb } from "@/db";
import { loadModels } from "@/lib/models";
import { toTakeJson } from "@/lib/take-json";

export default function Home({ searchParams }: { searchParams: Promise<{ take?: string }> }) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Takes</h1>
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
          <CardHeader>
            <CardTitle>Takes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="py-12 text-center text-sm text-muted-foreground">
              No takes yet. Your first video will show up here.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

/** Reads ?take=<id> so a reload picks up the take that was running. */
async function StudioLoader({ searchParams }: { searchParams: Promise<{ take?: string }> }) {
  const { take: takeId } = await searchParams;
  let initialTake = null;
  if (takeId && /^[0-9a-f-]{36}$/i.test(takeId)) {
    const [row] = await getDb().select().from(generations).where(eq(generations.id, takeId));
    if (row) initialTake = toTakeJson(row);
  }
  return <Studio models={loadModels()} initialTake={initialTake} />;
}
