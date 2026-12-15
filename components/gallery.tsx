import Link from "next/link";
import { count, desc, sum } from "drizzle-orm";
import { TakeCard } from "@/components/take-card";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { generations, getDb } from "@/db";
import { loadModels } from "@/lib/models";
import { toTakeJson } from "@/lib/take-json";

const PAGE_SIZE = 24;

/** Every take ever made (app, MCP and CLI), newest first, read from Neon. */
export async function Gallery({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const db = getDb();
  const [rows, [totals]] = await Promise.all([
    db.select().from(generations).orderBy(desc(generations.createdAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ takes: count(), usd: sum(generations.estimatedUsd) }).from(generations),
  ]);

  // Show the model's label when we have its file, else the path without the kind.
  const labels = new Map(loadModels().map((m) => [m.path, m.label]));
  const nameFor = (path: string) => labels.get(path) ?? path.split("/").slice(0, -1).join("/");
  const pages = Math.max(1, Math.ceil(totals.takes / PAGE_SIZE));

  return (
    <>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-baseline justify-between gap-2">
          Takes
          <span className="text-sm font-normal text-muted-foreground">
            {totals.takes} takes · ${Number(totals.usd ?? 0).toFixed(2)} estimated
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">No takes yet. Your first video will show up here.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((row) => (
              <TakeCard key={row.id} initial={toTakeJson(row)} modelName={nameFor(row.model)} />
            ))}
          </div>
        )}
        {pages > 1 && (
          <nav className="mt-6 flex items-center justify-center gap-4 text-sm">
            {page > 1 && <Link href={`?page=${page - 1}`}>← Newer</Link>}
            <span className="text-muted-foreground">
              Page {page} of {pages}
            </span>
            {page < pages && <Link href={`?page=${page + 1}`}>Older →</Link>}
          </nav>
        )}
      </CardContent>
    </>
  );
}
