// Saves the real size and length of every finished video that doesn't have them yet. Free: it only reads file headers.
//   npm run videos:measure
import { neon } from "@neondatabase/serverless";
import { and, eq, isNotNull, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { generations } from "../db/schema";
import { readVideoFacts } from "../lib/video-file";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing. Add it to .env.local.");
  const db = drizzle(neon(url));

  const takes = await db
    .select()
    .from(generations)
    .where(and(eq(generations.status, "completed"), isNotNull(generations.resultUrl), isNull(generations.videoWidth)));
  for (const take of takes) {
    const facts = await readVideoFacts(take.resultUrl!);
    if (facts) await db.update(generations).set(facts).where(eq(generations.id, take.id));
    const text = facts ? `${facts.videoWidth}×${facts.videoHeight}, ${facts.videoSeconds} s, ${facts.videoBytes} bytes` : "couldn't be read (expired?)";
    console.log(`${take.id}  ${take.model}: ${text}`);
  }
  console.log(`${takes.length} takes checked.`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
