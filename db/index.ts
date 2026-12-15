import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Created on first use, so importing this file never fails at build time.
let client: ReturnType<typeof drizzle<typeof schema>> | undefined;

export function getDb() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is missing. Add it to .env.local.");
    client = drizzle(neon(url), { schema });
  }
  return client;
}

export { generations } from "./schema";
export type { Take, NewTake } from "./schema";
