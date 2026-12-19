import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { auth as clerkAuth } from "@clerk/nextjs/server";
import { getSessionUser } from "@/lib/auth";
import NoAccess from "./no-access";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MeetingAI - AI-Powered Meeting Notes",
  description: "Record, transcribe and get AI-powered notes for all your meetings",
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

  return (
    <html lang="nl">
      <body className={inter.className}>
        <Providers>{blocked ? <NoAccess /> : children}</Providers>
      </body>
    </html>
  );
}
