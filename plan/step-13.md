# Step 13: No limits, and drag-and-drop images

**Goal:** make the app simpler. Signed-in users can use everything a model offers, and adding an image is one drag, click or paste.

## Remove

1. The money limits and their env variables: `TAKES_GENERATION_ENABLED`, `TAKES_DAILY_LIMIT_USD`, `TAKES_IP_DAILY_LIMIT`, `TAKES_PUBLIC_MAX_SECONDS`. The code that checks them goes too, including the IP hashing.
2. `TAKES_ADMIN_EMAILS`. `/lab` works only under `npm run dev` and is a 404 in production, like deleting. Canceling is for the take's owner, or any take under `npm run dev`.

The `ip_hash` column stays in the database, unused, so this step needs no migration.

## Keep

- Sign-in to generate and edit, checked on the server first.
- The price before Generate, and the confirm dialog. An unknown price shows "Price unknown" and is allowed.
- The input must match the model's schema, and a video input must be one of our own finished takes.

## Image fields

- Drag and drop, click to choose, or paste (Ctrl/Cmd+V). The box lights up while dragging. Afterwards there is a preview with a "Remove" button.
- A paste goes to the first empty image field on screen, or to the field whose box has the focus.
- JPEG, PNG and WebP only. Other types get a clear message.
- The browser shrinks big images before upload: longest side at most 1280 px, JPEG at 80% quality, same aspect ratio. Smaller images are left alone. The preview says "Compressed from 13.2 MB to 212 KB".
- Anything still over 4 MB is refused, because Vercel's request limit is 4.5 MB. The same limit covers video and audio files.

## Env

`DATABASE_URL`, `HF_CREDENTIALS`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`.

## Done when

- Lint, types and build pass.
- In a production build, `/lab` is a 404.
- A large local image is shrunk by drop, click and paste, without uploading it.
- Nothing was generated.
