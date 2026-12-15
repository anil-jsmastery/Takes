# Step 1: Scaffold the app

**Goal:** an empty Takes app that runs at http://localhost:3000, with the layout we'll fill in later.

## Do

1. Scaffold Next.js 16.5.1 with npm in a temporary folder:
   `npx create-next-app@16.5.1 _app --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --yes`
2. Move the scaffold into the project root:
   - Move everything from `_app/` up one level, then delete `_app/`.
   - If `_app/` has its own `.git`, delete it.
   - If `_app/` has its own `CLAUDE.md`, don't copy it; keep ours.
   - Don't overwrite `CLAUDE.md`, `BUILD.md`, `plan/`, `.claude/`, `notes/`, `docs/`, `test-assets/` or `.env.example`.
   - Merge `.gitignore`: ignore `.env*` but keep `!.env.example`.
3. Pin exact versions in `package.json`: remove every `^` and `~`. Run `npm install`.
4. Set up shadcn/ui with `npx shadcn@4.24.1 init`, using the neutral base colour and a dark theme by default. Add these components: button, card, badge, input, textarea, label, select, switch, dialog, sonner.
5. Build the page shell in `app/page.tsx`:
   - **Header:** "Takes". Under it a small line: "Higgsfield API + MCP test bench".
   - **Left: a "New take" card.** It has a model select, an empty area where the model's fields will go, and a Generate button. All disabled for now, with the note "Connects in step 4".
   - **Right: a "Takes" gallery.** Empty state: "No takes yet. Your first video will show up here."
   - On phones, the two columns stack.
6. Set the page title to "Takes". Remove the default Next.js demo content.

## Done when

- `npm run dev` shows the shell with no console errors.
- lint, types and build pass.
- `package-lock.json` is the only lockfile.
