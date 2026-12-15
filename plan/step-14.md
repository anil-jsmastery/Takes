# Step 14: One-panel generator

**Goal:** the generator on `/` is one card. The video is on top, and one form below makes it or edits it.

## The card, top to bottom (the same order on mobile, in one column)

1. **Player.** One area that always has the same place:
   - nothing made yet: "Your video will appear here"
   - generating or editing: the status, elapsed time and a shimmer (with Cancel while queued)
   - done: the video, with "Took 3m 36s · Expires in 6 days" under it
   - failed, blocked, canceled or expired: what happened, in words
2. **Versions strip:** original → edits. Clicking one loads it on top, and edits then apply to it.
3. **"Start new"**, a small link. It clears the video and goes back to the last Create model. The create prompt stays.
4. **Model menu**, one for everything, in two groups:
   - "Create": text-to-video and image-to-video models
   - "Edit this video": edit models. Disabled, with the hint "Generate a video first", until a finished video is on top
5. **Form** for the selected model:

   | | Create model | Edit model |
   |---|---|---|
   | Prompt placeholder | "Describe your video" | "Describe the change, e.g. make it snow" |
   | Above the prompt | nothing | chip "Editing: <first words of the source prompt> · 8 s" with × to stop editing |
   | Image drop zone | when the model needs an image | optional images are under "More settings" |
   | Button and dialog | "Generate", "Generate this video?" | "Edit video", "Edit this video?" |

   The model's other fields are under "More settings". The price is next to the button and updates live.

## Rules

- The selected model never changes by itself when a video finishes.
- The video field of an edit model is not shown: it is always the video on top.
- Create and edit prompts are kept apart, so switching models never sends one as the other. The edit prompt clears when its edit finishes, and stays when the edit fails.
- Each model remembers its settings while the page is open.
- Placeholders are fainter and italic, so they don't look like typed text.
- The separate "Edit with a prompt" card is removed.
- No server changes: `createTake` still does every check.

## Done when

- Lint, types and build pass.
- With faked submits and a signed-in user: create → edit → switch versions → start new.
- Nothing was generated.
