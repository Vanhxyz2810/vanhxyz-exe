import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Header } from "@/components/Header";
import { Palette } from "@/components/Palette";
import { Footer } from "@/components/sections/Footer";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

const title = "Vanhxyz, reverse engineer and security researcher";
const description =
  "Portfolio of Vanhxyz: reverse engineering, malware analysis, binary exploitation and backend development.";

export const metadata: Metadata = {
  metadataBase: new URL("https://vanhxyz.dev"),
  title,
  description,
  authors: [{ name: "Vanhxyz" }],
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", url: "/" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0c0f",
};

// Smooth scrolling starts after load, so restoring a scroll position is instant.
const boot = `addEventListener("load",function(){document.documentElement.dataset.ready=""},{once:true})`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        {children}
        <Footer />
        <Palette />
      </body>
    </html>
  );
}
