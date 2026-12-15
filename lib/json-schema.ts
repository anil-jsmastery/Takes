// A small JSON Schema helper for the parts Higgsfield model schemas use.
// Safe to import from both the browser and the server.

export type JsonSchema = {
  type?: string | string[];
  title?: string;
  description?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  enum?: unknown[];
  const?: unknown;
  default?: unknown;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  format?: string;
  items?: JsonSchema;
  minItems?: number;
  maxItems?: number;
  multipleOf?: number;
  anyOf?: JsonSchema[];
  oneOf?: JsonSchema[];
  allOf?: JsonSchema[];
  not?: JsonSchema;
  if?: JsonSchema;
  then?: JsonSchema;
  else?: JsonSchema;
  additionalProperties?: boolean;
};

export type FormValues = Record<string, unknown>;

function typeOf(value: unknown): string {
  if (Array.isArray(value)) return "array";
  if (value === null) return "null";
  if (typeof value === "number") return Number.isInteger(value) ? "integer" : "number";
  return typeof value;
}

function matchesType(expected: string, value: unknown) {
  const actual = typeOf(value);
  return expected === actual || (expected === "number" && actual === "integer");
}

/** Returns a list of readable problems. An empty list means the value is valid. */
export function validate(schema: JsonSchema | boolean, value: unknown, path = "input"): string[] {
  if (schema === true) return [];
  if (schema === false) return [`${path} isn't allowed here`]; // some models write "image_url": false inside a rule
  const errors: string[] = [];

  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some((t) => matchesType(t, value))) return [`${path} must be ${types.join(" or ")}`];
  }
  if (schema.const !== undefined && value !== schema.const) errors.push(`${path} must be ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${path} must be one of ${schema.enum.join(", ")}`);

  if (typeof value === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${path} must be at least ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${path} must be at most ${schema.maximum}`);
    if (schema.multipleOf !== undefined) {
      const steps = value / schema.multipleOf;
      if (Math.abs(steps - Math.round(steps)) > 1e-6) errors.push(`${path} must be in steps of ${schema.multipleOf}`);
    }
  }
  if (typeof value === "string") {
    if (schema.minLength !== undefined && value.length < schema.minLength) errors.push(`${path} is too short`);
    if (schema.maxLength !== undefined && value.length > schema.maxLength) errors.push(`${path} is too long (max ${schema.maxLength})`);
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) errors.push(`${path} is empty or invalid`);
    if (schema.format === "uri" && !/^https?:\/\/\S+$/.test(value)) errors.push(`${path} must be a URL`);
    if (schema.format === "uuid" && !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) errors.push(`${path} must be an ID (UUID)`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${path} needs at least ${schema.minItems} items`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push(`${path} allows at most ${schema.maxItems} items`);
    if (schema.items) value.forEach((item, i) => errors.push(...validate(schema.items!, item, `${path}[${i}]`)));
  }
  if (typeOf(value) === "object") {
    const obj = value as Record<string, unknown>;
    for (const key of schema.required ?? []) {
      if (obj[key] === undefined) errors.push(`${key} is required`);
    }
    for (const [key, v] of Object.entries(obj)) {
      const prop = schema.properties?.[key];
      if (prop !== undefined) errors.push(...validate(prop, v, key));
      else if (schema.additionalProperties === false) errors.push(`${key} is not a field of this model`);
    }
  }
  if (schema.anyOf && !schema.anyOf.some((s) => validate(s, value, path).length === 0)) {
    errors.push(describeAlternatives(schema.anyOf, "at least one of"));
  }
  if (schema.oneOf && schema.oneOf.filter((s) => validate(s, value, path).length === 0).length !== 1) {
    errors.push(describeAlternatives(schema.oneOf, "exactly one of"));
  }
  for (const rule of schema.allOf ?? []) errors.push(...validate(rule, value, path));
  if (schema.not && validate(schema.not, value, path).length === 0) errors.push(oneNeeded(schema.not));
  const branch = branchFor(schema, value);
  const branchErrors = branch ? validate(branch, value, path) : [];
  if (branchErrors.length) errors.push(...(dependsOnSetting(schema.if!) ? branchErrors : [oneNeeded(schema)]));
  return errors;
}

/** The `then` or `else` part that applies to this value. */
function branchFor(schema: JsonSchema, value: unknown) {
  if (!schema.if) return undefined;
  return validate(schema.if, value).length === 0 ? schema.then : schema.else;
}

/** True for a rule like "when multi_shots is on…". Other rules are about which inputs are filled in. */
function dependsOnSetting(rule: JsonSchema) {
  return Object.values(rule.properties ?? {}).some((p) => p.const !== undefined);
}

/** Every field named in an "at least one of these" rule, however deep the rule is written. */
function namesIn(rule: JsonSchema | undefined): string[] {
  if (!rule) return [];
  // "image_urls has at most 0 items" and "image_url": false are ways to say: not filled in.
  const unfilled = Object.entries(rule.properties ?? {}).filter(([, p]) => (p as unknown) === false || p.maxItems === 0);
  const inner = [rule.if, rule.not, ...(rule.anyOf ?? []), ...(rule.oneOf ?? []), rule.then, rule.else];
  return [...new Set([...(rule.required ?? []), ...unfilled.map(([name]) => name), ...inner.flatMap(namesIn)])];
}

/** The fields of a schema's own if/then/else rule, without its always-required fields. */
const ruleNames = ({ if: when, then, else: otherwise }: JsonSchema) => namesIn({ if: when, then, else: otherwise });

function oneNeeded(rule: JsonSchema) {
  const names = rule.if ? ruleNames(rule) : namesIn(rule);
  return names.length ? `Provide at least one of: ${names.join(", ")}` : "Input doesn't match the allowed combinations";
}

function describeAlternatives(options: JsonSchema[], words: string) {
  const names = options.map((o) => (o.required ?? []).join(" + ")).filter(Boolean);
  return names.length ? `Provide ${words}: ${names.join(", ")}` : `Input doesn't match the allowed combinations`;
}

/**
 * Fields that must be filled, including "one of these" fields.
 * `values` matters for rules such as "with multi_shots on, multi_prompt is needed instead of prompt".
 */
export function requiredFields(schema: JsonSchema, values: FormValues) {
  const always = new Set(schema.required ?? []);
  const either = new Set([...(schema.anyOf ?? []), ...(schema.oneOf ?? [])].flatMap((s) => s.required ?? []));
  if (schema.not) namesIn(schema.not).forEach((name) => either.add(name));
  for (const rule of [schema, ...(schema.allOf ?? [])]) {
    if (!rule.if) continue;
    if (dependsOnSetting(rule.if)) branchFor(rule, values)?.required?.forEach((name) => always.add(name));
    else ruleNames(rule).forEach((name) => either.add(name));
  }
  always.forEach((name) => either.delete(name));
  return { always, either };
}

/** Starting values: the model's cheap values first, then the schema defaults. Const fields are left out. */
export function initialValues(schema: JsonSchema, cheap: FormValues = {}): FormValues {
  const values: FormValues = {};
  for (const [key, prop] of Object.entries(schema.properties ?? {})) {
    if (prop.const !== undefined) continue;
    if (cheap[key] !== undefined) values[key] = cheap[key];
    else if (prop.default !== undefined) values[key] = prop.default;
  }
  return values;
}

function isEmpty(value: unknown) {
  return value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);
}

/** The exact request body: only schema fields, no empty optional ones. Required const fields are filled in. */
export function buildBody(schema: JsonSchema, values: FormValues): FormValues {
  const body: FormValues = {};
  for (const [key, prop] of Object.entries(schema.properties ?? {})) {
    const raw = values[key];
    const value = Array.isArray(raw) ? raw.filter((item) => item !== "") : raw; // empty lines of a list
    if (!isEmpty(value)) body[key] = value;
    else if (prop.const !== undefined && schema.required?.includes(key)) body[key] = prop.const;
  }
  return body;
}

/** Media fields are the ones named *_url or *_urls, except links to a document or a web page. */
export function isMediaField(name: string) {
  return /_urls?$/.test(name) && !/^(file|link)_urls?$/.test(name);
}
