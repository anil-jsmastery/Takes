import "server-only";
import fs from "node:fs";
import path from "node:path";
import { modelFileSchema, type ModelInfo } from "./model-types";

const MODELS_DIR = path.join(process.cwd(), "models");

/** Loads and checks every models/*.json file, hidden ones too, sorted by kind and label. */
export function loadModels(): ModelInfo[] {
  const files = fs.readdirSync(MODELS_DIR).filter((f) => f.endsWith(".json"));
  const models = files.map((file) => {
    const parsed = modelFileSchema.safeParse(JSON.parse(fs.readFileSync(path.join(MODELS_DIR, file), "utf8")));
    if (!parsed.success) throw new Error(`models/${file} is invalid: ${parsed.error.message}`);
    return { ...parsed.data, slug: file.replace(/\.json$/, "") } as ModelInfo;
  });
  return models.sort((a, b) => a.kind.localeCompare(b.kind) || a.label.localeCompare(b.label));
}

/** The models for the menus on / and /lab: all except the hidden ones. */
export const menuModels = () => loadModels().filter((m) => !m.hidden);

/** A readable name for a model path: the label from its file, or the path for models without one (MCP takes). */
export function modelLabels() {
  const labels = new Map(loadModels().map((m) => [m.path, m.label]));
  return (path: string) => labels.get(path) ?? (path.includes("/") ? path.split("/").slice(0, -1).join("/") : path);
}

export function findModel(slug: string) {
  return loadModels().find((m) => m.slug === slug);
}
