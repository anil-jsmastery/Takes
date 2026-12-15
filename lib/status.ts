// Every status a take can have, with a label and badge colour.
export const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  submitting: { label: "Submitting", className: "bg-sky-500/15 text-sky-300" },
  queued: { label: "Queued", className: "bg-amber-500/15 text-amber-300" },
  in_progress: { label: "In progress", className: "bg-blue-500/15 text-blue-300" },
  completed: { label: "Completed", className: "bg-emerald-500/15 text-emerald-300" },
  failed: { label: "Failed", className: "bg-red-500/15 text-red-300" },
  nsfw: { label: "Blocked (NSFW)", className: "bg-fuchsia-500/15 text-fuchsia-300" },
  canceled: { label: "Canceled", className: "bg-zinc-500/20 text-zinc-300" },
  error: { label: "Error", className: "bg-red-500/15 text-red-300" },
};

// Final statuses never change again, so we stop polling them. "error" is our own (submit failed).
export const DONE_STATUSES = ["completed", "failed", "nsfw", "canceled", "error"];

export function isDone(status: string) {
  return DONE_STATUSES.includes(status);
}
