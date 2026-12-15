import "server-only";
import { auth, clerkClient } from "@clerk/nextjs/server";

export const SIGN_IN_FIRST = "Sign in to generate";

/** The signed-in visitor's Clerk user id, or null. Server actions call this before doing anything else. */
export async function signedInUserId(): Promise<string | null> {
  return (await auth()).userId;
}

/** True when the user's main email is verified and listed in TAKES_ADMIN_EMAILS. An empty list means nobody. */
export async function isAdmin(userId: string | null): Promise<boolean> {
  const admins = (process.env.TAKES_ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (!userId || !admins.length) return false;
  const email = (await (await clerkClient()).users.getUser(userId)).primaryEmailAddress;
  return email?.verification?.status === "verified" && admins.includes(email.emailAddress.toLowerCase());
}
