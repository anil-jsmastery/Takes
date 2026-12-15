# Step 16: Image drop, ratio chips, sticky header, scroll fix, player fit

**Goal:** the generator on `/` is easier to start from a photo, shows shapes instead of words, and the page always scrolls. Nothing is generated.

## 1. The page always scrolls (urgent)

Cause, reproduced on the step 15 code:

- The components are Base UI (not Radix). A Base UI Select locks the page's scroll while its list is open, and so does a Dialog.
- `cacheComponents` keeps `/` alive in the background. Leaving with a list open and coming back locked the page again, as soon as it appeared.
- "Generate" scrolled to the player while the dialog's lock was still on. In browsers where the lock turns `<body>` into an inner scroller, that scroll was lost.
- The header was not sticky, so it was simply scrolled away.

Fix, in `components/ui/`, so it covers every page:

- `select.tsx`: `modal={false}` and `alignItemWithTrigger={false}` (that option locks the page too).
- `dialog.tsx`: `modal="trap-focus"`. The focus stays in the dialog, but the page is never locked.
- Nothing in the app sets a scroll lock any more, so none can be left behind.

## 2. Image drop zone

- Always there for "Create" models, above the prompt: "Start from an image (optional)". Edit models start from the video on top, so they don't show it.
- The image belongs to the page, not to one model. `lib/start-image.ts` says which field of a model takes it.
- Adding an image with a text-to-video model selected switches to the same path with `image-to-video`. The prompt and the settings that fit are kept. Note: "Switched to Kling 3.0 Turbo · image to video".
- Removing the image switches back, if we were the ones who switched.
- A model that can't take an image says so, with "Pick an image model". Generate is off until the image is gone, so no one pays for a video without their image.

## 3. Ratio chips, duration slider

- `components/option-chips.tsx`: one chip per value the model's schema lists. Ratios are drawn in their shape.
- Short lists (such as resolution) are chips too. Long ones stay a dropdown.
- Under the ratio chips: "Need another ratio?" with one link per missing ratio and how many models have it. It opens the model menu with only those models.
- Image-to-video starts with `auto` (or `adaptive`) when the model has it.
- Duration is a slider over the model's range, or over its fixed values (5 / 10 s). The price follows at once when the model file has rates, and the server's answer replaces it.
- Ratio and duration are next to the prompt, not under "More settings".

## 4. Model menu

- Tags per model: Text, Image, Video (what it accepts) and the number of ratios.
- It can be opened with a filter, shown as a chip with ×.

## 5. Dropdowns don't cover labels

Lists open inside the form and push the next fields down, instead of lying on top of them.

## 6. Sticky header, player fit

- The header is sticky with a solid background. `--header-height` in `globals.css` is also the page's `scroll-padding-top`, so every automatic scroll stops under it.
- `lib/aspect.ts` sizes the player and the Explore cards to the video's real shape, at most 70% of the screen high. Before the video has loaded, the ratio that was asked for is used.

## Done when

- Lint, types and build pass.
- With faked submits, in Chrome and Safari's engine, at desktop and phone width: the page scrolls before and after every action, and `<body>` has no lock styles.
- Committed as "step 16: image drop, ratio chips, sticky header, scroll fix, player fit". Nothing was generated.
