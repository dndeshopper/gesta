import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE } from "@/lib/constants";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${SITE.name} | Web agency per attività locali`,
  description: SITE.description,
  keywords: [
    "web agency",
    "siti web AI",
    "automazioni",
    "gestionale appuntamenti",
    "attività locali",
    "Italia",
    "Bertinoro",
  ],
  openGraph: {
    title: `${SITE.name} — Siti web, AI e automazioni`,
    description: SITE.description,
    locale: "it_IT",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it" className="dark scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
