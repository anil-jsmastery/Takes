import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";

// Clerk reads the session here, so auth() works in pages and server actions.
// Signing in is NOT enforced here: the server actions check it themselves.
export default clerkMiddleware(async (auth, req) => {
  // The lab page checks this too, but by then the response has started with status 200.
  // Sending non-admins to a path that doesn't exist gives them a real 404.
  if (/^\/lab(\/|$)/.test(req.nextUrl.pathname) && !(await isAdmin((await auth()).userId))) {
    return NextResponse.rewrite(new URL("/no-such-page", req.url));
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files, unless found in search params.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
