// Higgsfield API client with plain fetch. No Next.js imports, so scripts can use it.
// App code must import "@/lib/higgsfield" instead (it is marked server-only).
// Docs: https://docs.higgsfield.ai/docs/llms.txt

import type { Price } from "./model-types";

export const HF_BASE_URL = "https://api.higgsfield.ai";

export type HfStatus = "queued" | "in_progress" | "completed" | "failed" | "nsfw" | "canceled";
export const FINAL_STATUSES = ["completed", "failed", "nsfw", "canceled"] as const;

export function isFinal(status: string) {
  return (FINAL_STATUSES as readonly string[]).includes(status);
}

/** A Higgsfield HTTP error with a short message a person can act on. */
export class HiggsfieldError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public retryAfterSeconds?: number,
    public detail?: unknown,
  ) {
    super(message);
    this.name = "HiggsfieldError";
  }
}

function authHeader() {
  const credentials = process.env.HF_CREDENTIALS;
  if (!credentials) {
    throw new HiggsfieldError("HF_CREDENTIALS is missing. Add the console API key to .env.local.", 0, "missing_credentials");
  }
  // The docs describe "KEY_ID:KEY_SECRET". The console's "Copy API key" gives one value; we send it as is.
  return `Key ${credentials}`;
}

/** Turns Higgsfield's { detail } body into readable text. detail can be a string, a list or an object. */
function detailText(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((d) => {
        const item = d as { loc?: unknown[]; msg?: string };
        const field = Array.isArray(item.loc) ? item.loc.filter((p) => p !== "body").join(".") : "";
        return field ? `${field}: ${item.msg ?? JSON.stringify(d)}` : (item.msg ?? JSON.stringify(d));
      })
      .join("; ");
  }
  if (detail && typeof detail === "object") {
    const obj = detail as { message?: string; code?: string };
    return obj.message ?? obj.code ?? JSON.stringify(detail);
  }
  return "";
}

async function toError(res: Response): Promise<HiggsfieldError> {
  const body = (await res.json().catch(() => null)) as { detail?: unknown } | null;
  const detail = body?.detail;
  const text = detailText(detail);
  const objDetail = detail && typeof detail === "object" && !Array.isArray(detail) ? (detail as Record<string, unknown>) : {};
  const code = typeof objDetail.code === "string" ? objDetail.code : undefined;
  const headerRetry = Number(res.headers.get("retry-after"));
  const bodyRetry = Number(objDetail.retry_after_seconds);
  const retryAfter = Number.isFinite(headerRetry) && headerRetry > 0 ? headerRetry : Number.isFinite(bodyRetry) && bodyRetry > 0 ? bodyRetry : undefined;

  let message: string;
  switch (res.status) {
    case 401:
      message = "Wrong API key. Check HF_CREDENTIALS.";
      break;
    case 402:
    case 403:
      // The docs list 403 for insufficient balance; 402 is not documented but handled the same way.
      message = "Not enough balance. Top up in the Higgsfield console.";
      break;
    case 422:
      message = `Higgsfield rejected the input: ${text || "validation failed"}`;
      break;
    case 429:
      message = `Higgsfield is busy. Try again in ${retryAfter ?? "a few"} seconds.`;
      break;
    case 404:
      message = `Not found: ${text || "request or model not available for this account"}`;
      break;
    case 409:
      message = "Still running. Try again when the take has finished.";
      break;
    case 423:
    case 503:
      message = `Model unavailable right now: ${text || res.statusText}`;
      break;
    default:
      message = `Higgsfield error ${res.status}: ${text || res.statusText}`;
  }
  return new HiggsfieldError(message, res.status, code, retryAfter, detail);
}

async function hfFetch(pathOrUrl: string, init: RequestInit = {}) {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : `${HF_BASE_URL}/${pathOrUrl.replace(/^\//, "")}`;
  return fetch(url, {
    ...init,
    headers: { Authorization: authHeader(), Accept: "application/json", ...init.headers },
    cache: "no-store",
  });
}

export type SubmitResult = { requestId: string; statusUrl: string; cancelUrl: string; status: HfStatus; raw: unknown };

/**
 * Submits one generation. On a network error or a 5xx it resends ONCE with the SAME
 * Idempotency-Key, so Higgsfield returns the original request instead of charging twice.
 */
export async function submit(modelPath: string, input: Record<string, unknown>, opts: { idempotencyKey: string }): Promise<SubmitResult> {
  const send = () =>
    hfFetch(modelPath, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": opts.idempotencyKey },
      body: JSON.stringify(input),
    });

  let res: Response;
  try {
    res = await send();
    if (res.status >= 500) res = await send();
  } catch {
    res = await send(); // network error: one resend with the same key
  }
  if (!res.ok) throw await toError(res);

  const raw = (await res.json()) as { request_id: string; status_url: string; cancel_url: string; status: HfStatus };
  return { requestId: raw.request_id, statusUrl: raw.status_url, cancelUrl: raw.cancel_url, status: raw.status, raw };
}

export type StatusResult = {
  status: HfStatus;
  resultUrl: string | null;
  expiresAt: string | null;
  error: string | null;
  raw: Record<string, unknown>;
};

/** Reads the status. Pass the statusUrl from submit when you have it (the docs say not to build URLs). */
export async function getStatus(requestId: string, statusUrl?: string | null): Promise<StatusResult> {
  const res = await hfFetch(statusUrl || `requests/${requestId}/status`);
  if (!res.ok) throw await toError(res);
  const raw = (await res.json()) as Record<string, unknown>;

  type Url = { url?: string } | undefined;
  const video = raw.video as Url;
  const images = raw.images as Url[] | undefined;
  const audio = raw.audio as Url;
  const audios = raw.audios as Url[] | undefined;
  const resultUrl = video?.url ?? images?.[0]?.url ?? audio?.url ?? audios?.[0]?.url ?? null;

  return {
    status: raw.status as HfStatus,
    resultUrl,
    expiresAt: typeof raw.expires_at === "string" ? raw.expires_at : null,
    error: typeof raw.error === "string" ? raw.error : null,
    raw,
  };
}

/** Cancels a request. Works only while it is queued; Higgsfield returns 400 once it has started. */
export async function cancel(requestId: string): Promise<void> {
  const res = await hfFetch(`requests/${requestId}/cancel`, { method: "POST" });
  if (res.status === 400) throw new HiggsfieldError("Already started, can't cancel.", 400, "already_started");
  if (!res.ok) throw await toError(res);
}

/** Deletes Higgsfield's copy (files, prompt, parameters). Returns 409 while still running. */
export async function remove(requestId: string): Promise<void> {
  const res = await hfFetch(`requests/${requestId}`, { method: "DELETE" });
  if (!res.ok) throw await toError(res);
}

/**
 * Works out a price from a sentence like "Standard self-serve rates in USD per video second: 480p: $0.1177;
 * 720p: $0.2647. Total price = selected rate × output duration in seconds."
 * The whole text must have this form. Other sentences add audio, HDR or input-video charges, so a rate
 * picked out of them could be too low. Those return null.
 */
export function priceFromSentence(text: string, input: Record<string, unknown>): number | null {
  const match = text
    .trim()
    .match(/^(?:Standard self-serve rates|Rates) in USD per video second: ([^=]+)\. Total price = selected rate × output duration in seconds\.?$/i);
  if (!match) return null;

  const rates = new Map<string, number>();
  for (const part of match[1].split(/[;,]\s*/)) {
    const rate = part.match(/^(\d+[pk]): \$(\d+(?:\.\d+)?)$/i); // e.g. "480p: $0.1177"
    if (!rate) return null;
    rates.set(rate[1].toLowerCase(), Number(rate[2])); // the sentence says "4K", the model schema "4k"
  }
  const usd = (rates.get(String(input.resolution).toLowerCase()) ?? 0) * Number(input.duration);
  return usd > 0 ? usd : null;
}

/**
 * Cost estimate from the free POST /estimate/<model-path>. Higgsfield answers in one of two ways:
 * - { "usd": "0.100" }: source "api"
 * - { "pricing_description": "Standard self-serve rates…" }: we do the sum, source "parsed"
 * Returns null when neither gives a number. lib/pricing.ts then tries the model file.
 */
export async function estimate(modelPath: string, input: Record<string, unknown>): Promise<Price | null> {
  try {
    const res = await hfFetch(`estimate/${modelPath}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (res.status === 401) throw await toError(res); // a wrong key should be loud, not "Cost unknown"
    if (!res.ok) return null;
    const body = (await res.json()) as { usd?: string | number | null; pricing_description?: string };
    if (body.usd !== undefined && body.usd !== null) {
      const usd = Number(body.usd);
      return Number.isFinite(usd) ? { usd, source: "api" } : null;
    }
    const usd = priceFromSentence(body.pricing_description ?? "", input);
    return usd === null ? null : { usd, source: "parsed" };
  } catch (err) {
    if (err instanceof HiggsfieldError) throw err;
    return null;
  }
}

export { UPLOAD_TYPES, MAX_UPLOAD_BYTES } from "./media";

/**
 * Uploads a file and returns its public URL, to pass in an *_url field.
 * 1. POST /files/generate-upload-url with { content_type }
 * 2. PUT the bytes to upload_url with EVERY header from upload_headers (e.g. x-amz-tagging).
 *    No Higgsfield auth header goes to that presigned URL.
 * We don't use the SDK's uploadImage(), which is reported broken (GitHub issue #11).
 */
export async function uploadFile(bytes: ArrayBuffer | Uint8Array, contentType: string): Promise<string> {
  const res = await hfFetch("files/generate-upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content_type: contentType }),
  });
  if (!res.ok) throw await toError(res);
  const target = (await res.json()) as { upload_url: string; public_url: string; upload_headers?: Record<string, string> };

  const put = await fetch(target.upload_url, {
    method: "PUT",
    headers: { "Content-Type": contentType, ...target.upload_headers },
    body: bytes instanceof Uint8Array ? new Blob([bytes as Uint8Array<ArrayBuffer>]) : new Blob([bytes]),
  });
  if (!put.ok) throw new HiggsfieldError(`Upload failed (${put.status}): ${(await put.text()).slice(0, 200)}`, put.status, "upload_failed");
  return target.public_url;
}
