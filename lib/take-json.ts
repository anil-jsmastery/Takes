import type { Take } from "@/db/schema";

// A take as the browser sees it: dates are ISO strings, and the visitor's IP hash and user id are left out.
export type TakeJson = Omit<Take, "ipHash" | "userId" | "createdAt" | "submittedAt" | "completedAt" | "expiresAt" | "checkedAt"> & {
  createdAt: string;
  submittedAt: string | null;
  completedAt: string | null;
  expiresAt: string | null;
  checkedAt: string | null;
};

const iso = (d: Date | null) => (d ? d.toISOString() : null);

export function toTakeJson(row: Take): TakeJson {
  const { ipHash: _ipHash, userId: _userId, ...t } = row;
  void _ipHash;
  void _userId;
  return {
    ...t,
    createdAt: t.createdAt.toISOString(),
    submittedAt: iso(t.submittedAt),
    completedAt: iso(t.completedAt),
    expiresAt: iso(t.expiresAt),
    checkedAt: iso(t.checkedAt),
  };
}
