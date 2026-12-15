import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Takes",
  description: "Type a prompt. Get a video. Edit it with words.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Dark theme by default: the "dark" class turns on shadcn's dark colours.
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {/* The shadcn theme makes Clerk's forms use the colours in globals.css. */}
        <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up" appearance={{ theme: shadcn }}>
          <SiteHeader />
          {children}
          <Toaster theme="dark" richColors />
        </ClerkProvider>
      </body>
    </html>
  );
}
