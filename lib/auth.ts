import "server-only";
import { auth } from "@clerk/nextjs/server";

export const SIGN_IN_FIRST = "Sign in to generate";

/** The signed-in visitor's Clerk user id, or null. Server actions call this before doing anything else. */
export async function signedInUserId(): Promise<string | null> {
  return (await auth()).userId;
}
