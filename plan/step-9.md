# Step 9 (optional): Keep videos after 7 days

**Goal:** Higgsfield deletes its copy about 7 days after a take finishes. Copy each finished take to our own storage, so the gallery keeps working.

Only do this step if Anil has chosen a free storage tier and added its keys to `.env.local`. Options include any S3-compatible bucket, such as Cloudflare R2, Backblaze B2 or Supabase Storage.

## Do

1. Add a `storedUrl` column (nullable) and a migration.
2. When a take turns `completed` (in the status route), copy the file to the bucket:
   - Stream the file from `resultUrl` into the bucket, under `takes/<id>.<ext>`.
   - Don't hold the whole file in memory.
   - Save `storedUrl`.
   - If the copy fails, keep `resultUrl` and retry on the next poll, at most 3 tries.
3. The gallery prefers `storedUrl`. The "Expires in N days" label only shows when there is no `storedUrl`.
4. Add a script, `npm run takes:backfill`, that copies existing takes that haven't expired yet.

## Done when

- A new take has a `storedUrl`, and it plays from our bucket.
