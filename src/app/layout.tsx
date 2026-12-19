import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { brand } from "@/lib/brand";
import "./globals.css";
import { Providers } from "./providers";
import { auth as clerkAuth, currentUser } from "@clerk/nextjs/server";
import { getSessionUser } from "@/lib/auth";
import NoAccess from "./no-access";

const inter = Inter({ subsets: ["latin"], variable: "--font-body" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-head" });

export const metadata: Metadata = {
  title: brand.title,
  description: brand.description,
  icons: { icon: brand.favicon },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Ingelogd bij Clerk maar niet op de toegangslijst → geen toegang tot de app.
  const { userId } = await clerkAuth();
  const blocked = Boolean(userId) && !(await getSessionUser());
  const blockedEmail = blocked
    ? await currentUser()
        .then((u) => u?.primaryEmailAddress?.emailAddress ?? u?.emailAddresses[0]?.emailAddress ?? null)
        .catch(() => null)
    : null;

  return (
    <html lang="nl" data-brand={brand.id} className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className={inter.className}>
        <Providers>{blocked ? <NoAccess email={blockedEmail} /> : children}</Providers>
      </body>
    </html>
  );
}
