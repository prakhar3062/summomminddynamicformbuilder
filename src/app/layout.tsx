/**
 * Root layout component for the Next.js application
 * This layout wraps all pages and provides global styling and metadata
 * Includes FormProvider for global form state management
 */

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { FormProvider } from "@/contexts/FormContext";
import ThemeToggle from "@/components/ThemeToggle";
import SkipToContent from "@/components/SkipToContent";
import KeyboardShortcuts from "@/components/KeyboardShortcuts";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dynamic Form Builder",
  description: "A Next.js 13+ dynamic form builder with custom validation and live preview",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SkipToContent />
        <ThemeToggle />
        <KeyboardShortcuts />
        <FormProvider>{children}</FormProvider>
      </body>
    </html>
  );
}
