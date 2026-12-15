import type { JsonSchema } from "./json-schema";
import type { Pricing } from "./model-types";

// Reads the "Pricing" text of a model's docs page. The free estimate answers with the same kind of text.
// Every format below was seen on a real page. Anything else returns null: no price is better than a wrong one.

type Rates = Record<string, number>;

const MODE_OF: Record<string, string> = { "720p": "std", "1080p": "pro", "4k": "4k" }; // Kling's `mode` values
const ASPECT_16_9: Record<string, number> = { "480p": 854 * 480, "720p": 1280 * 720 }; // pixels, for token prices

export function parsePricing(text: string, schema: JsonSchema): Pricing | null {
  const t = withoutExamples(text);
  const pricing = parseAny(t, schema);
  if (!pricing || !Object.keys(pricing.usdPerSecond).length) return null;

  // Safety check: an amount we didn't use may be an extra charge, so then we don't know the price.
  const used = new Set(amountsIn(pricing));
  const unknown = [...t.matchAll(/\$(\d+(?:\.\d+)?)/g)].some((m) => !used.has(Number(m[1])));
  return unknown && !isTokenPrice(t) ? null : pricing;
}

const isTokenPrice = (t: string) => t.startsWith("Token-metered pricing");

/** Worked examples contain totals such as "costs $6.58", which are not rates. */
function withoutExamples(text: string) {
  return text
    .replace(/For example,[^$]*\$[\d.]+[^.]*\./g, "")
    .replace(/A billable second is not an output second[\s\S]*$/, "")
    .trim();
}

function amountsIn(value: unknown): number[] {
  if (typeof value === "number") return [value];
  return value && typeof value === "object" ? Object.values(value).flatMap(amountsIn) : [];
}

function parseAny(t: string, schema: JsonSchema): Pricing | null {
  const read = (part: string) => readRates(part, schema);
  const only = (resolution: string, rate: string) => toRates([[resolution, rate]], schema);
  let m: RegExpMatchArray | null;

  // "Billable video tokens = ceil((input + generated seconds) × width × height × 24 fps / 1024)"
  if (isTokenPrice(t)) {
    m = t.match(/each 1,000 video tokens cost \$(\d+(?:\.\d+)?) without video input or \$(\d+(?:\.\d+)?) with video input/);
    if (!m) return null;
    const perSecond = (usd: string) =>
      toRates(Object.entries(ASPECT_16_9).map(([r, pixels]) => [r, ((pixels * 24) / 1024 / 1000) * Number(usd)]), schema);
    return { usdPerSecond: perSecond(m[1]), usdPerSecondWithVideo: perSecond(m[2]), usdPerInputSecond: perSecond(m[2]) };
  }

  // A table with "Audio off" and "Audio on" columns
  if (/\| Audio off \| Audio on \|/.test(t)) {
    const rows = [...t.matchAll(/^\| [^|]*?(\d+[pk])[^|]*\| \$(\d+(?:\.\d+)?) \| \$(\d+(?:\.\d+)?) \|$/gim)];
    return {
      usdPerSecond: toRates(rows.map((r) => [r[1], r[2]]), schema),
      usdPerSecondWithAudio: toRates(rows.map((r) => [r[1], r[3]]), schema),
    };
  }

  // "at 1080p: audio off (sound=off): $0.0962; audio on (sound=on): $0.1443"
  m = t.match(/output video at (\d+[pk]): audio off \(sound=off\): \$(\d+(?:\.\d+)?); audio on \(sound=on\): \$(\d+(?:\.\d+)?)/i);
  if (m) return { usdPerSecond: only(m[1], m[2]), usdPerSecondWithAudio: only(m[1], m[3]) };

  // "(480p / 720p / 1080p): input video $a / $b / $c; output video $d / $e / $f"
  m = t.match(/by resolution \(([^)]+)\): input video ([^;]+); output video ([^;]+?)\. Price = total measured input video seconds × input rate \+/);
  if (m) {
    const [names, input, output] = m.slice(1).map((list) => list.split(" / "));
    const pair = (usd: string[]) => toRates(names.map((name, i) => [name, usd[i].replace("$", "")]), schema);
    return { usdPerSecond: pair(output), usdPerInputSecond: pair(input) };
  }

  // "- Without video input: 480p: $a; …  - With video input: 480p: $b; …"
  m = t.match(/- Without video input: (.+)\n- With video input: (.+)\n[\s\S]*Input video duration is not added/);
  if (m) return { usdPerSecond: read(m[1]), usdPerSecondWithVideo: read(m[2]) };

  // Kling 4.0 reference: "without / with video input: 720p $a / $b; …" and its own rule for 4K
  if (/Per output second, without \/ with video input:/.test(t)) {
    const both = [...t.matchAll(/(\d+p) \$(\d+(?:\.\d+)?) \/ \$(\d+(?:\.\d+)?)/g)];
    const fourK = t.match(/4K: \$(\d+(?:\.\d+)?)\/output s without video; with video, \$(\d+(?:\.\d+)?) × \(output \+ max\(input, output\)\)/);
    if (!fourK) return null;
    return {
      usdPerSecond: toRates([...both.map((r) => [r[1], r[2]] as [string, string]), ["4k", fourK[1]]], schema),
      usdPerSecondWithVideo: toRates([...both.map((r) => [r[1], r[3]] as [string, string]), ["4k", fourK[2]]], schema),
      usdPerInputSecond: only("4k", fourK[2]),
      inputAtLeastOutput: true,
      ...hdrExtra(t, schema),
    };
  }

  // Kling 4.0 edit: per output second, but 4K also bills the input
  m = t.match(/charged per second of output video: ([^.]+\.\d+; [^.]+\.\d+)\.[\s\S]*4K: \$(\d+(?:\.\d+)?) × \(output duration \+ max\(/);
  if (m) {
    const fourK = only("4k", m[2]);
    return { usdPerSecond: { ...read(m[1]), ...fourK }, usdPerInputSecond: fourK, inputAtLeastOutput: true, ...hdrExtra(t, schema) };
  }

  // Kling 4.0 Flash: "billable second" counts output and input
  if (/Billable duration = output duration \+ max\(total input video duration, output duration\)/.test(t)) {
    m = t.match(/^(\d+p): without input video, \$(\d+(?:\.\d+)?) per output second\. With input video, \$(\d+(?:\.\d+)?) per billable second/);
    if (m) return { usdPerSecond: only(m[1], m[2]), usdPerSecondWithVideo: only(m[1], m[3]), usdPerInputSecond: only(m[1], m[3]), inputAtLeastOutput: true };
    m = t.match(/^(\d+p): \$(\d+(?:\.\d+)?) per billable second/);
    return m && { usdPerSecond: only(m[1], m[2]), inputSecondsBilled: true, inputAtLeastOutput: true };
  }

  // MiniMax H3 (only in the estimate): "2K output costs $0.13 per generated second."
  m = t.match(/^(\d+k) output costs \$(\d+(?:\.\d+)?) per generated second/i);
  if (m) return { usdPerSecond: only(m[1], m[2]), ...extraImages(t) };

  // "Roughly costs $0.318 per second at 480p, …"
  if (/^Roughly costs \$/.test(t)) {
    return { usdPerSecond: toRates([...t.matchAll(/\$(\d+(?:\.\d+)?) per second at (\d+[pk])/gi)].map((r) => [r[2], r[1]]), schema) };
  }

  // "USD 0.08/sec": one rate for every resolution
  m = t.match(/^USD (\d+(?:\.\d+)?)\/sec$/);
  if (m) return { usdPerSecond: Object.fromEntries((schema.properties?.resolution?.enum ?? []).map((r) => [String(r), Number(m![1])])) };

  // The common form: "480p: $0.05; 720p: $0.10. Total price = selected rate × …"
  const inputSecondsBilled = /input video seconds \+ output seconds\) × rate|output seconds \+ prepared input-video seconds\) ×/.test(t);
  if (!inputSecondsBilled && !/Total price = selected rate ×|^Price per second \(output\):/.test(t)) return null;
  const cap = t.match(/capped at (\d+) seconds/);
  return {
    usdPerSecond: read(t.replace(/HDR adds[\s\S]*$/, "")),
    ...(inputSecondsBilled && { inputSecondsBilled }),
    ...(/rounded up to a whole second/.test(t) && { sourceSeconds: "rounded up" as const }),
    ...(/rounded to the nearest whole second/.test(t) && { sourceSeconds: "rounded" as const }),
    ...(cap && { maxSourceSeconds: Number(cap[1]) }),
    ...hdrExtra(t, schema),
    ...extraImages(t),
  };
}

/** Finds every "480p: $0.05", "480p $0.05", "480p — $0.05" and "480p draft: $0.05". */
function readRates(text: string, schema: JsonSchema): Rates {
  return toRates([...text.matchAll(/(\d+[pk])(?: draft)?(?::| —)? \$(\d+(?:\.\d+)?)/gi)].map((m) => [m[1], m[2]]), schema);
}

/** Uses the schema's own spelling ("480P", "4k") or its `mode` values as the keys. */
function toRates(pairs: [string, string | number][], schema: JsonSchema): Rates {
  const { resolution, mode } = schema.properties ?? {};
  const rates: Rates = {};
  for (const [name, usd] of pairs) {
    const size = name.toLowerCase();
    const key = resolution?.enum
      ? resolution.enum.find((r) => String(r).toLowerCase() === size)
      : mode?.enum
        ? mode.enum.find((v) => v === MODE_OF[size])
        : size;
    if (key !== undefined) rates[String(key)] = Number(Number(usd).toFixed(4));
  }
  return rates;
}

function hdrExtra(t: string, schema: JsonSchema): Pick<Pricing, "hdrExtra"> {
  const m = t.match(/HDR adds \$(\d+(?:\.\d+)?)(?:\/output s| per second of output video) at 1080p or \$(\d+(?:\.\d+)?) at 4K/);
  return m ? { hdrExtra: toRates([["1080p", m[1]], ["4k", m[2]]], schema) } : {};
}

function extraImages(t: string): Pick<Pricing, "extraImages"> {
  const m = t.match(/first (?:5|five) reference images are included; each additional (?:reference )?image costs \$(\d+(?:\.\d+)?)/);
  return m ? { extraImages: { included: 5, usdEach: Number(m[1]) } } : {};
}
