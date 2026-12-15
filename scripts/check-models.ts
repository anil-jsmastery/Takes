// Checks every models/*.json file: the form's fields, a valid sample input and the live price.
// Only calls Higgsfield's free estimate endpoint. Generates nothing.
//   npm run models:check
import { generatorFields } from "../lib/form-fields";
import { initialValues, isMediaField, requiredFields, validate, type JsonSchema } from "../lib/json-schema";
import { isEditKind } from "../lib/kinds";
import { isVideoField, videoFieldOf } from "../lib/media";
import type { ModelInfo } from "../lib/model-types";
import { loadModels } from "../lib/models";
import { sizeField } from "../lib/output-size";
import { sampleInput, sampleSourceSeconds } from "../lib/price-input";
import { usdFor } from "../lib/price-math";
import { priceOf } from "../lib/pricing";

const PAUSE_MS = 250;
const SIMPLE = ["string", "integer", "number", "boolean"];

/** True when the form has a control for this field (see components/model-form.tsx). */
function hasControl(name: string, prop: JsonSchema): boolean {
  if (isMediaField(name) || prop.enum) return true;
  if (prop.type !== "array") return SIMPLE.includes(String(prop.type));
  const item = prop.items;
  if (item?.type === "object") return Object.entries(item.properties ?? {}).every(([n, p]) => hasControl(n, p));
  return SIMPLE.includes(String(item?.type));
}

/** Fields without a control, and required fields that the form on / doesn't show. */
function formProblems(model: ModelInfo) {
  const props = model.schema.properties ?? {};
  const found = Object.entries(props)
    .filter(([name, prop]) => prop.const === undefined && !hasControl(name, prop))
    .map(([name]) => `no form control for ${name}`);

  const videoField = isEditKind(model.kind) ? videoFieldOf(model.schema) : undefined;
  if (isEditKind(model.kind) && !videoField) found.push("an edit model without a video field");

  const values = initialValues(model.schema, model.cheap);
  const { main, more } = generatorFields(model, values);
  for (const name of requiredFields(model.schema, values).always) {
    const filledByUs = name === "prompt" || name === videoField || (isEditKind(model.kind) && name === sizeField(model)) || props[name]?.const !== undefined;
    if (!filledByUs && !main.includes(name) && !more.includes(name)) found.push(`${name} is required but not on the form`);
  }
  return found;
}

async function priceProblems(model: ModelInfo) {
  const input = sampleInput(model);
  const invalid = validate(model.schema, input);
  if (invalid.length) return { price: null, found: [`the sample input is invalid: ${invalid.join("; ")}`] };

  const found: string[] = [];
  const sourceSeconds = sampleSourceSeconds(model, input);
  const price = await priceOf(model, input, sourceSeconds);
  const inFile = model.pricing ? usdFor(model.pricing, input, sourceSeconds) : null;
  if (!price) found.push("no live price");
  if (model.pricing && !inFile) found.push("the pricing in the model file doesn't cover its cheap settings");
  if (price && inFile && Math.abs(price.usd - inFile) > 0.005) {
    found.push(`the live price $${price.usd.toFixed(3)} differs from the model file's $${inFile.toFixed(3)}`);
  }
  return { price, found };
}

async function main() {
  const models = loadModels();
  const problems: string[] = [];
  const count = { create: 0, edit: 0, hidden: 0 };

  for (const model of models) {
    if (model.hidden) {
      count.hidden++;
      console.log(`hidden    ${model.slug}: ${model.access ?? "no access note"}`);
      continue;
    }
    const editing = isEditKind(model.kind);
    count[editing ? "edit" : "create"]++;
    const { price, found } = await priceProblems(model);
    found.unshift(...formProblems(model));
    problems.push(...found.map((f) => `${model.slug}: ${f}`));

    const extraVideos = Object.entries(model.schema.properties ?? {})
      .filter(([name, prop]) => editing && isVideoField(name, prop) && name !== videoFieldOf(model.schema))
      .map(([name]) => name);
    const note = extraVideos.length ? `  (not on /: ${extraVideos.join(", ")})` : "";
    const cost = price ? `$${price.usd.toFixed(3)} (${price.source})` : "no price";
    console.log(`${found.length ? "PROBLEM " : "ok      "}  ${model.slug}  ${cost}${note}`);
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  }

  console.log(`\n${models.length} model files: ${count.create} Create, ${count.edit} Edit this video, ${count.hidden} hidden from the menu.`);
  console.log(problems.length ? `\nProblems:\n  ${problems.join("\n  ")}` : "No problems.");
  if (problems.length) process.exitCode = 1;
}

main();
