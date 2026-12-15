# Takes: build guide

Takes is a small Next.js app that does **video generation only**. It works with **any** Higgsfield video model and any kind of video: text to video, image to video, reference images, edit, extend, motion transfer.

- Every take is saved in **Neon Postgres**.
- You'll also make a video from Claude Code with the **Higgsfield MCP**, save it with the **Neon MCP**, and see it in the app's gallery.

**How models work:** each model is one file in `models/`, built from its Higgsfield docs page. The form builds itself from that file. To add a model, save its page in `docs/higgsfield/` and run `/add-model docs/higgsfield/<file>.md`. No new UI code is needed.

You build it with Claude Code, one step at a time: `/step 1`, `/step 2`, and so on. A fresh conversation for each step is fine.

## What's free and what isn't

| Service | Free? | What you need |
|---|---|---|
| Neon Postgres | ✅ Free tier | A Neon account |
| Higgsfield **API** (the app) | ❌ No free tier | A card and a **$5 minimum top-up**. Failed and blocked jobs are refunded. |
| Higgsfield **MCP / CLI** (Claude Code) | ❌ Uses plan credits | The help center says MCP needs a **paid plan** (Starter $19/mo). Try your free account first. Cancel after testing. |
| Video storage | Higgsfield keeps files about 7 days | We save the link. Optional step 9 copies files to a free bucket. |

**Expected spend for steps 1–8:** about $2–3 of the $5 API top-up, plus the MCP plan if needed. Prices differ a lot between models. The app shows an estimate and asks before every video.

## One-time setup

1. **Tools:** Node 22.9 or newer (`node -v`), VS Code and the Claude Code extension.
2. **Project folder:** make an empty folder `takes`, unzip this kit into it, run `git init`, and open it in VS Code.
3. **Neon:**
   - Sign up for free at neon.com.
   - Add the MCP: `claude mcp add --transport http neon https://mcp.neon.tech/mcp`
   - In Claude Code, run `/mcp` and sign in.
4. **Higgsfield API key.** Start a timer now for the eval log.
   - Go to console.higgsfield.ai.
   - Add a card and top up $5.
   - Create a key. The **ID** and **secret** are shown once, so save them somewhere safe.
5. **Starter model pages.** In the console, open each model, click **"Copy for agent"**, and paste the text into `docs/higgsfield/`:

   | Model | File |
   |---|---|
   | MiniMax H3 Lite text-to-video (cheapest) | `minimax-h3-lite-t2v.md` |
   | Seedance 2.5 text-to-video | `seedance-2-5-t2v.md` |
   | Seedance 2.5 image-to-video | `seedance-2-5-i2v.md` |

   `docs/higgsfield/README.md` lists more models worth adding later: extend, edit, reference, long clips, motion transfer.
6. **Test image for step 7:** put any JPG at `test-assets/start-frame.jpg`.

## Steps

### Step 1: Scaffold
- **Prompt:** `/step 1`
- **After:**
  - Run `npm run dev`. You should see the Takes shell.
  - `.gitignore` has `!.env.example`.

### Step 2: Database
- **Before:** Neon MCP connected.
- **Prompt:** `/step 2`
- **During:** paste `DATABASE_URL=` into `.env.local` when asked.
- **After:** the `generations` table exists in Neon.

### Step 3: First video (script)
- **Prompt:** `/step 3`
- **During:**
  - Add `HF_API_KEY_ID` and `HF_API_KEY_SECRET` to `.env.local`.
  - Approve one cheap video (about $0.13).
- **After:**
  - Open the video URL it prints.
  - Eval log: **minutes from signup to the first video**.

### Step 4: Any model, text to video in the app
- **Prompt:** `/step 4`
- **During:** nothing to add. (Step 13 removed the daily limit this step used to need.)
- **After:**
  - The model menu lists your saved models, and the form changes with the model.
  - Make one video in the browser on the cheapest model. Reload the page halfway through: the take keeps going.

### Step 5: Gallery
- **Prompt:** `/step 5` (nothing is spent)
- **After:** both videos show with an `API` badge. Try Delete.

### Step 6: Cost and safety
- **Prompt:** `/step 6`
- **After:**
  - The cost shows before Generate, with a confirm dialog.
  - With the limit set to `0.01`, Generate is refused.
  - A double-click makes only one take.

### Step 7: Media inputs (image, video, audio)
- **Prompt:** `/step 7`
- **After:** animate `test-assets/start-frame.jpg` with Seedance 2.5 image-to-video (about $0.50; check the estimate). If you added an extend or edit model, try "Use as input" on a finished take.

### Step 8: MCP workflow
- **Before:**
  - Sign in at higgsfield.ai and check whether MCP needs the Starter plan.
  - Add the MCP: `claude mcp add --transport http higgsfield https://mcp.higgsfield.ai/mcp`. This command comes from a third-party guide; Higgsfield doesn't publish one.
  - Run `/mcp`, choose **higgsfield**, then **Authenticate**.
  - Ask: "Using the higgsfield tools, what is my credit balance?"
- **Prompt:** `/step 8`
- **After:**
  - The gallery shows the take with an `MCP` badge.
  - Fill in the API vs MCP comparison in the eval log.
- **Optional, CLI:**
  1. `npm i -g @higgsfield/cli@1.2.2`
  2. `higgsfield auth login`
  3. `npx skills add higgsfield-ai/skills`
  4. Make the same video and save it as `source = 'cli'`.

### Adding more models (any time)
1. Save the page in `docs/higgsfield/`.
2. Run `/add-model docs/higgsfield/<file>.md`.
3. Reload the app; the model is in the menu.

### Optional steps
- `/step 9`: copy videos to your own free bucket, so they outlive Higgsfield's 7 days.
- `/step 10`: webhooks instead of polling. Needs a public URL.

## Tips

- **Claude Code can't read `.env.local`,** on purpose. Add the lines yourself, and mask secrets when you paste in chat.
- **In MCP prompts, name the server:** "Using the higgsfield tools…".
- **Every video costs money.** Claude Code asks first. Say no if the settings aren't the cheapest.
- **Some models may need sales access.** Their form shows a note. Write it down in the eval log.
