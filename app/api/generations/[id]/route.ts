import { SIGN_IN_FIRST, signedInUserId } from "@/lib/auth";
import { refreshTake } from "@/lib/refresh-take";
import { toTakeJson } from "@/lib/take-json";

// The browser polls this every few seconds. It asks Higgsfield for the status and updates the row.
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await signedInUserId())) return Response.json({ error: SIGN_IN_FIRST }, { status: 401 });
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: "Bad take id" }, { status: 400 });

  const take = await refreshTake(id);
  if (!take) return Response.json({ error: "Take not found" }, { status: 404 });
  return Response.json(toTakeJson(take), { headers: { "Cache-Control": "no-store" } });
}
