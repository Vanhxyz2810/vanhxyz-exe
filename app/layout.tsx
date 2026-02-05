import type { Metadata } from "next";
import { JetBrains_Mono, Inter } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vanhxyz | Reverse Engineer & Security Researcher",
  description:
    "Portfolio of a security researcher specializing in low-level analysis, reverse engineering, and backend development.",
  keywords: [
    "reverse engineering",
    "backend development",
    "assembly",
    "backend development",
    "CTF",
    "binary exploitation",
    "security research",
  ],
  authors: [{ name: "Vanhxyz" }],
  openGraph: {
    title: "Vanhxyz | Reverse Engineer",
    description: "Reverse Engineering × Backend Development",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jetbrainsMono.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased bg-terminal-bg text-terminal-text">
        {children}
      </body>
    </html>
  );
}
