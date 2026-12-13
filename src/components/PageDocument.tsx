import { Geist, Geist_Mono } from "next/font/google";
import "@/app/globals.css";
import type { AppLocale } from "@/lib/types";
import { SiteAnalytics } from "./SiteAnalytics";
import { Suspense } from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

export function PageDocument({ children, locale }: { children: React.ReactNode; locale: AppLocale }) {
  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}<Suspense fallback={null}><SiteAnalytics /></Suspense></body>
    </html>
  );
}
