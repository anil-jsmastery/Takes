# Step 7: Media inputs, so every kind of video works

**Goal:** models that take an image, video or audio input work too. This covers image-to-video, reference-to-video, video edit, video extend and motion transfer, with no per-model code.

## Do

1. Read https://docs.higgsfield.ai/docs/concepts/file-uploads.md.
2. Add `uploadFile(bytes, contentType)` to `lib/higgsfield-core.ts` and re-export it from `lib/higgsfield.ts`:
   1. `POST /files/generate-upload-url` with `{ content_type }`.
   2. `PUT` the bytes to `upload_url` with **every** header from `upload_headers`, such as `x-amz-tagging`. Don't send the Higgsfield auth header there.
   3. Return `public_url`.

   Note in `notes/eval-log.md` that we skipped the SDK's `uploadImage()` because of issue #11.
3. **Media picker** for every schema field ending in `_url` or `_urls`:
   - **What it accepts:** guess the type from the field name and description (image, video or audio). Only accept the formats in the upload docs: JPEG, PNG, WebP or GIF for images, MP4 for video, WAV for audio.
   - **Fields ending in `_urls`** take several files, up to the schema's `maxItems`.
   - **Sources:** a file from the computer, a public URL pasted in, or a **finished take**. A take's `resultUrl` is already public, so it works for extend, edit and motion fields.
   - **Size:** limit to 50 MB per file. Note in the eval log if Higgsfield rejects a smaller file.
   - **When uploads happen:** files upload when Generate is pressed, after the cost check. A failed upload stops the take before anything is spent.
4. **Database:** save every media input in the take's `input` JSON. Set `inputImageUrl` to the first image input, if there is one.
5. **Gallery:** show small thumbnails of a take's media inputs on its card. Add an "Extend" / "Use as input" action on completed takes. It opens the form with a model whose schema has a video `_url` field, and prefills that field.

## Done when

- **Ask before generating**, and say the estimated cost.
- Anil animates a still image with an image-to-video model: `test-assets/start-frame.jpg`, or any JPG he picks.
- If a video-extend or video-edit model is in `models/`, Anil feeds it a finished take. Ask before generating that too.
