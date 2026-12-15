# Step 8: The MCP workflow (Higgsfield MCP + Neon MCP)

**Goal:** from inside Claude Code, generate the same video through the **Higgsfield MCP server**. Then save it to our database through the **Neon MCP server**, so it shows up in the app with an `MCP` badge. Two MCP servers, one workflow, and no app code needed to generate.

Before this step, Anil has added the Higgsfield MCP server (`claude mcp add --transport http higgsfield https://mcp.higgsfield.ai/mcp`) and signed in via `/mcp`.

## Do

1. List the tools the `higgsfield` MCP server offers. Write their names and one-line purposes to `notes/higgsfield-mcp-tools.md` (Higgsfield publishes no official tool list).
2. Check the balance with the balance tool and report it.
3. Pick the same prompt and model as the step 4 video. Get the cost first: use the cost or `get_cost` option if the tool has one. **Ask Anil before generating.**
4. Generate. Then wait for the job with the MCP's wait/status tools. Count how many tool calls the wait took, and how long it took in total.
5. With the **Neon MCP**, insert one row into `generations`:
   - `source = 'mcp'`, the `kind`, the model, the prompt
   - `input`: the parameters you passed
   - `requestId`: the job ID if there is one
   - `status = 'completed'`, `resultUrl`
   - `submittedAt` / `completedAt`, and `expiresAt` if known
   - `estimatedUsd`: null. MCP spends plan credits, not dollars, so record the credits it used in the eval log instead.

   Check the schema first and match it exactly.
6. Add a short section to `notes/eval-log.md` comparing API and MCP:
   - setup time
   - time to first video
   - tool calls needed
   - what it cost (dollars vs plan credits)
   - anything that broke

## Done when

- The gallery shows the MCP take with an `MCP` badge next to the API takes.
- `notes/higgsfield-mcp-tools.md` lists the real tool names.
- The comparison is in the eval log.

Optional (Higgsfield's own recommended route for Claude Code): repeat once with the CLI. Use `higgsfield generate create ... --wait --json`, save it with `source = 'cli'`, and compare.
