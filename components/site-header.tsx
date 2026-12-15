import Link from "next/link";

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
      </nav>
    </header>
  );
}
