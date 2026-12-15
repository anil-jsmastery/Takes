# Higgsfield model pages

Takes works with any Higgsfield **video** model. Claude Code turns each page saved here into a model file in `models/`. The form then builds itself from that model's fields, and unknown fields are rejected by Higgsfield with a 422.

**All pages are fetched by a script:** `npm run models:sync` saves the page of every model in `notes/api-vs-mcp/api-models.md` here, and writes its file in `models/`. Run it again to get the newest pages. Don't edit the pages by hand, because the next sync overwrites them.

**To add a model later:** add a row with its path to the table in `notes/api-vs-mcp/api-models.md`, then run the sync.

The file name is the model path with dashes. The five pages saved before the script keep their short names, such as `minimax-h3-lite-t2v.md`.

The Seedance 2.5 pages are also public, at `https://docs.higgsfield.ai/docs/models/seedance-2-5/<text-to-video|image-to-video|reference-to-video|video-edit|video-extend>.md`.
