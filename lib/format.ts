// Small formatting helpers shared by the form, the current take and the gallery.

export function formatDuration(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m ? `${m}m ${s}s` : `${s}s`;
}

/** "Expires in 6 days", "Expires in 3 hours" or "Expired". */
export function formatExpiry(expiresAt: string | null, now = Date.now()) {
  if (!expiresAt) return null;
  const ms = new Date(expiresAt).getTime() - now;
  if (ms <= 0) return "Expired";
  const days = Math.floor(ms / 86_400_000);
  if (days >= 1) return `Expires in ${days} day${days === 1 ? "" : "s"}`;
  const hours = Math.max(1, Math.floor(ms / 3_600_000));
  return `Expires in ${hours} hour${hours === 1 ? "" : "s"}`;
}

/** "212 KB" or "13.2 MB". */
export function formatBytes(bytes: number) {
  const mb = bytes / 1024 / 1024;
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatUsd(usd: number | string | null | undefined) {
  if (usd === null || usd === undefined || usd === "") return null;
  return `$${Number(usd).toFixed(2)}`;
}

/** How long a take took, from submit to completion. */
export function tookText(submittedAt: string | null, completedAt: string | null) {
  if (!submittedAt || !completedAt) return null;
  return `Took ${formatDuration(new Date(completedAt).getTime() - new Date(submittedAt).getTime())}`;
}
