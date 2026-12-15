# Step 17: Separate edit flow

**Goal:** on `/`, making a video and editing one are two clear modes. Nobody sees edit models before there is a video to edit. Nothing is generated.

## 1. Create mode

- The model menu lists only Create models (text, image, reference to video). The greyed-out "Edit this video" group is gone.
- Until a finished video is on top, a hint under the button says: "After your video is ready, you can edit it with words."

## 2. Edit mode

- With a finished video on top, "✏️ Edit this video" shows under the player, with one sentence about what it does.
- Clicking it selects Happy Wan (`DEFAULT_EDIT_MODEL` in `lib/kinds.ts`) and the form follows:
  - "← Back to create", then the "Editing: … · 4 s" chip, prompt, price and "Edit video".
  - The menu lists only edit models, in groups with a short description (`EDIT_GROUPS` in `lib/kinds.ts`): Video edit, Extend, Motion transfer (motion control too), Object swap, Restyle.
- "← Back to create" returns to the Create model, prompt, image and settings from before. The video stays on top.
- A finished edit doesn't leave edit mode, so the next edit can follow at once.

## 3. Tags in the menu

What the model needs from you (`modelTags` in `lib/start-image.ts`):

- Create: "Prompt", "+ Image", "+ Video", and the number of ratios when there is a choice.
- Edit: "Uses this video", "+ Prompt", "+ Image", and the number of ratios or "Keeps original shape".

## 4. Price note for edits

- Under the price: "Edits are billed for the input video plus the new video (e.g. a 4 s edit ≈ 8 s of video)."
- Some models don't bill the input video (Kling O3, Seedance 2.5, Genjutsu, motion control). For those the note says "This model bills for the new video only." `billsInputVideo` in `lib/price-math.ts` decides, from the same rates as the price.

## Done when

- Lint, types and build pass.
- With faked submits, at desktop and phone width: create → "Edit this video" → edit → back to create.
- Committed as "step 17: separate edit flow" and pushed. Nothing was generated.
