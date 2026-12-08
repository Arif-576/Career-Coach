import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { LanguageProvider } from "@/components/language-provider";
export const metadata: Metadata = { title: "CareerNova AI — Your career, in motion", description: "A personal AI career mentor, recruiter, and success partner." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);
  return <html lang="en"><body><LanguageProvider>{clerkConfigured ? <ClerkProvider>{children}</ClerkProvider> : children}</LanguageProvider></body></html>;
}
