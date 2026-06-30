import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

/**
 * =========================================
 * Skripizee — Root Layout
 * -----------------------------------------
 * Root layout component with global fonts,
 * metadata, Sonner toast provider, and
 * theme initialization.
 * =========================================
 */

export const metadata: Metadata = {
  title: "Skripizee — AI-Powered Thesis Writing Platform",
  description:
    "Platform AI yang membantu mahasiswa menyusun skripsi dari awal hingga sidang secara otomatis. Generator judul, proposal, bab 1-5, literatur review, dan simulasi sidang.",
  keywords: [
    "skripsi",
    "thesis",
    "AI",
    "generator",
    "mahasiswa",
    "penelitian",
    "proposal",
    "sidang",
  ],
  authors: [{ name: "Skripizee" }],
  openGraph: {
    title: "Skripizee — AI-Powered Thesis Writing Platform",
    description:
      "Platform AI untuk membantu mahasiswa menyusun skripsi dari awal hingga sidang",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        {children}
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            duration: 4000,
            style: {
              fontFamily: "'Inter', sans-serif",
            },
          }}
        />
      </body>
    </html>
  );
}
