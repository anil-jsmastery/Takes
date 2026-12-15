# Step 2: Database (Neon free tier)

**Goal:** a `generations` table in Neon Postgres that stores every take.

## Do

1. With the **Neon MCP** server, create a Neon project named `takes`. If one exists, use it. Use the default branch and the database `neondb`.
2. Get the pooled connection string from Neon. **Don't write it anywhere.** Tell Anil to add this line to `.env.local`:
   `DATABASE_URL=<the pooled connection string>`
   Tell him to mask the password if he pastes it in chat.
3. Install `drizzle-orm@0.45.4`, `@neondatabase/serverless@1.2.2`, `drizzle-kit@0.31.11` (dev) and `tsx@4.23.16` (dev), with exact versions.
4. Create `db/schema.ts` with a table `generations`:

   | Column | Details |
   |---|---|
   | `id` | uuid, primary key, random default |
   | `source` | text: `api` \| `mcp` \| `cli`, default `api` |
   | `kind` | text: the model's kind, e.g. `text-to-video`, `image-to-video`, `video-extend` (free text, any value) |
   | `model` | text: the Higgsfield model path |
   | `prompt` | text |
   | `input` | jsonb: the exact body we sent |
   | `inputImageUrl` | text, nullable |
   | `requestId` | text, unique, nullable |
   | `statusUrl` | text, nullable |
   | `status` | text, default `submitting` |
   | `resultUrl` | text, nullable |
   | `error` | text, nullable |
   | `estimatedUsd` | numeric(10,4), nullable |
   | `idempotencyKey` | text, nullable |
   | `createdAt` | timestamptz, default now |
   | `submittedAt` | timestamptz, nullable |
   | `completedAt` | timestamptz, nullable |
   | `expiresAt` | timestamptz, nullable |
   | `checkedAt` | timestamptz, nullable: last time we asked Higgsfield |

5. Create `db/index.ts` with a Drizzle client on `@neondatabase/serverless`, and a `drizzle.config.ts`.
6. Add scripts:
   - `db:generate`: `drizzle-kit generate`
   - `db:migrate`: `node --env-file-if-exists=.env.local --import tsx scripts/migrate.ts`

   Write `scripts/migrate.ts` to run the migrations in `drizzle/`.
7. Generate the first migration. Then wait until Anil confirms `DATABASE_URL` is in `.env.local`, and run `npm run db:migrate`.
8. Add `DATABASE_URL=` to `.env.example`.

## Done when

- `npm run db:migrate` prints success.
- The Neon MCP shows the `generations` table with all its columns.
- lint, types and build pass.
