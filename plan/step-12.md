# Step 12: Clerk sign-in

**Goal:** anyone can watch videos, but only signed-in users can generate or edit one. The money guards stay exactly as they are.

## Pages

1. `/sign-in` and `/sign-up` show Clerk's components with the shadcn theme, so they use our dark colours.
2. Header: "Sign in" and "Sign up" when signed out, Clerk's user button when signed in.
3. `/` when signed out: the generator is visible, but Generate and Edit say "Sign in to generate". They open sign-in, then return to `/` (with `?take=<id>` when a video was open).
4. `/lab`: only for emails in `TAKES_ADMIN_EMAILS` (comma list). The email must be the user's main, verified one. Everyone else gets a 404.

Public: `/`, `/explore`, `/sign-in`, `/sign-up`. There is no `/api/explore` route: "Load more" is a server action, and it stays public. `/api/generations/[id]` (status polling) needs sign-in.

## Server checks

- `createTake` makes both new videos and edits. Its first line checks sign-in, before any price check, database call or Higgsfield call. There is no switch to turn this off.
- `uploadMedia` and `estimateTake` call Higgsfield too, so they check sign-in first.
- After that, the money guards from step 11 run unchanged.
- `proxy.ts` runs Clerk so the session can be read. It also gives non-admins a real 404 on `/lab`, because the page itself can only answer 200 once it has started streaming. The page checks again.

## Database

One new nullable column on `generations`: `user_id`, the Clerk user id. Old takes stay null. It is never sent to the browser.

## Env

`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `TAKES_ADMIN_EMAILS`. No new limits.

## Done when

- Lint, types and build pass.
- Signed out, calling `createTake` directly for a new video and for an edit returns "Sign in to generate", with nothing sent to Higgsfield and nothing written to the database.
- Signed in, the same calls save a row with `user_id` (tested with faked submits, rows deleted).
