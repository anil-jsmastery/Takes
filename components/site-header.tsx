import { Suspense } from "react";
import Link from "next/link";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="border-b">
      <nav className="mx-auto flex w-full max-w-6xl items-center gap-6 px-4 py-3 text-sm">
        <Link href="/" className="font-semibold tracking-tight">
          Takes
        </Link>
        <Link href="/" className="ml-auto text-muted-foreground hover:text-foreground">
          Create
        </Link>
        <Link href="/explore" className="text-muted-foreground hover:text-foreground">
          Explore
        </Link>
        {/* Fixed height, so the header doesn't jump when the session arrives. */}
        <div className="flex h-8 items-center gap-2">
          <Suspense>
            <Show when="signed-out">
              <SignInButton>
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </SignInButton>
              <SignUpButton>
                <Button size="sm">Sign up</Button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </Suspense>
        </div>
      </nav>
    </header>
  );
}
