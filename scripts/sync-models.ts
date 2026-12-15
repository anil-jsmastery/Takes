// Builds models/*.json for every Higgsfield API video model from its docs page. Generates nothing.
//   npm run models:sync               fetch every page again
//   npm run models:sync -- --offline  rebuild the model files from the pages in docs/higgsfield/
import fs from "node:fs";
import { listPresets } from "../lib/higgsfield-core";
import { modelFileSchema } from "../lib/model-types";
import { buildModel, kindOf } from "./model-page";

const LIST = "notes/api-vs-mcp/api-models.md";
const INDEX = "https://docs.higgsfield.ai/docs/llms.txt";
const PAUSE_MS = 700;
const MAX_FAILS = 3; // in a row
const offline = process.argv.includes("--offline");

type ModelFile = ReturnType<typeof buildModel> & { hidden?: boolean; choices?: Record<string, { value: string; label: string }[]> };

const pause = () => new Promise((resolve) => setTimeout(resolve, PAUSE_MS));

/** One request. Returns null for a 404, and throws for every other problem. */
async function get(url: string): Promise<string | null> {
  await pause();
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res.text();
}

/** The model's page: the console's llms.txt, or the docs site for models that are only there. */
async function fetchPage(path: string) {
  const page = await get(`https://dash.higgsfield.ai/models/${path}/llms.txt`);
  if (page) return page;
  const parts = path.replaceAll(".", "-").split("/");
  return get(`https://docs.higgsfield.ai/docs/models/${parts.slice(0, -1).join("-")}/${parts.at(-1)}.md`);
}

/** Every path in our list with its table row, plus paths that only the docs index has. */
async function listPaths() {
  const rows = new Map<string, string>();
  for (const line of fs.readFileSync(LIST, "utf8").split("\n")) {
    const path = line.match(/^\| `([^`]+)` \|/)?.[1];
    if (path) rows.set(path, line);
  }
  const index = offline ? "" : ((await get(INDEX)) ?? "");
  const extra = [...index.matchAll(/(?:dash|console)\.higgsfield\.ai\/models\/([\w./-]+?)(?:\/llms\.txt|\/playground|\))/g)].map((m) => m[1]);
  for (const path of extra) if (!rows.has(path)) rows.set(path, "");
  return rows;
}

/** Model files we already have, by model path, so a path never gets a second file. */
function existingFiles() {
  const files = new Map<string, { slug: string; docs: string; text: string }>();
  for (const name of fs.readdirSync("models").filter((f) => f.endsWith(".json"))) {
    const text = fs.readFileSync(`models/${name}`, "utf8");
    const { path, docs } = JSON.parse(text) as ModelFile;
    files.set(path, { slug: name.replace(/\.json$/, ""), docs, text });
  }
  return files;
}

/** Names for the IDs of a preset field, from the model's free preset list. Keeps the old ones when that can't be read. */
async function choicesFor(model: ModelFile, page: string, oldText: string | undefined) {
  if (!model.schema.properties?.preset_id || !page.includes(`GET /models/${model.path}/presets`)) return undefined;
  const old = oldText ? (JSON.parse(oldText) as ModelFile).choices : undefined;
  if (offline || !process.env.HF_CREDENTIALS) return old;
  try {
    const presets = await listPresets(model.path);
    return { preset_id: presets.map((p) => ({ value: p.id, label: p.name })) };
  } catch (err) {
    console.log(`  ! ${model.path}: preset list not read (${(err as Error).message})`);
    return old;
  }
}

/** Lists every model that is kept out of the menus, and why. */
function printHidden() {
  const models = [...existingFiles().values()].map((file) => JSON.parse(file.text) as ModelFile);
  const hidden = models.filter((m) => m.hidden);
  const why = (m: ModelFile) => m.access ?? 'no access note any more; delete "hidden" from its model file to show it again';
  console.log(`\nhidden from the menu: ${hidden.length}${hidden.map((m) => `\n  ${m.path}: ${why(m)}`).join("")}`);
  console.log(`\nin the menu: ${models.length - hidden.length}`);
}

async function main() {
  const existing = existingFiles();
  const done: Record<"added" | "updated" | "unchanged" | "skipped", string[]> = { added: [], updated: [], unchanged: [], skipped: [] };
  let failsInARow = 0;

  for (const [path, note] of await listPaths()) {
    if (path.startsWith("workflows/")) {
      done.skipped.push(`${path}: a console workflow without a docs page`);
      continue;
    }
    if (kindOf(path, {}) === "finalize-draft") {
      done.skipped.push(`${path}: needs the id of a draft`);
      continue;
    }

    const old = existing.get(path);
    const slug = old?.slug ?? path.replace(/[/.]/g, "-");
    const docs = old?.docs ?? `docs/higgsfield/${slug}.md`;
    let page: string | null;
    try {
      if (offline) page = fs.existsSync(docs) ? fs.readFileSync(docs, "utf8") : null;
      else page = await fetchPage(path);
      // A page that disappears must not wipe a good model file.
      if (!page && old) throw new Error("the page is gone (404), so the old file was kept");
      failsInARow = page ? 0 : failsInARow + 1;
    } catch (err) {
      failsInARow++;
      done.skipped.push(`${path}: ${(err as Error).message}`);
      if (failsInARow >= MAX_FAILS) break;
      continue;
    }

    const model: ModelFile = buildModel(path, docs, page, note);
    const choices = page ? await choicesFor(model, page, old?.text) : undefined;
    // No access: hide it from the menus. A hidden model stays hidden until "hidden" is deleted from its file.
    if (model.access || (old && (JSON.parse(old.text) as ModelFile).hidden)) model.hidden = true;
    if (choices) model.choices = choices;
    modelFileSchema.parse(model);

    const text = JSON.stringify(model, null, 2) + "\n";
    if (page && !offline) fs.writeFileSync(docs, page.trimEnd() + "\n");
    if (text !== old?.text) fs.writeFileSync(`models/${slug}.json`, text);
    const result = !old ? "added" : text === old.text ? "unchanged" : "updated";
    done[result].push(path + (model.hidden ? " (hidden)" : model.pricing ? "" : " (no price on its page)"));
    console.log(`${result.padEnd(9)} ${path}`);
    if (failsInARow >= MAX_FAILS) break;
  }

  for (const [result, list] of Object.entries(done)) console.log(`\n${result}: ${list.length}${list.map((l) => `\n  ${l}`).join("")}`);
  printHidden();
  if (failsInARow >= MAX_FAILS) {
    console.error(`\nStopped: ${MAX_FAILS} pages failed in a row.`);
    process.exitCode = 1;
  }
}

main();
