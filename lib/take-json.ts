import type { Take } from "@/db/schema";

// A take as the browser sees it: dates are ISO strings.
export type TakeJson = Omit<Take, "createdAt" | "submittedAt" | "completedAt" | "expiresAt" | "checkedAt"> & {
  createdAt: string;
  submittedAt: string | null;
  completedAt: string | null;
  expiresAt: string | null;
  checkedAt: string | null;
};

const iso = (d: Date | null) => (d ? d.toISOString() : null);

export function toTakeJson(t: Take): TakeJson {
  return {
    ...t,
    createdAt: t.createdAt.toISOString(),
    submittedAt: iso(t.submittedAt),
    completedAt: iso(t.completedAt),
    expiresAt: iso(t.expiresAt),
    checkedAt: iso(t.checkedAt),
  };
}
