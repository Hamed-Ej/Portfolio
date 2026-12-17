import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./projects/rpdf/rpdf.css";
import {
  CANONICAL_URL,
  INSTALLER,
  LICENSE_URL,
  REPO_URL,
  SCREENSHOT_ALT,
  SITE_URL,
  VERSION,
} from "./projects/rpdf/_lib/release";

const geist = localFont({
  src: [
    { path: "./projects/rpdf/_fonts/Geist-Regular.ttf", weight: "400", style: "normal" },
    { path: "./projects/rpdf/_fonts/Geist-Medium.ttf", weight: "500", style: "normal" },
    { path: "./projects/rpdf/_fonts/Geist-SemiBold.ttf", weight: "600", style: "normal" },
  ],
  variable: "--font-geist",
  display: "swap",
});

const title = "rPDF — A fast, minimal, native PDF reader for Windows";
const description =
  "rPDF is a fast, minimal, native PDF reader for Windows built in Rust with GPUI and hayro. Free and open source, with crisp tile-based rendering, smooth zoom, tabs, search, bookmarks, page themes, and focus mode.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  applicationName: "rPDF",
  authors: [{ name: "hamed", url: REPO_URL }],
  creator: "hamed",
  keywords: [
    "rPDF",
    "PDF reader",
    "Windows PDF reader",
    "Rust",
    "GPUI",
    "hayro",
    "native app",
    "open source",
  ],
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    type: "website",
    url: CANONICAL_URL,
    siteName: "rPDF",
    locale: "en_US",
    title: "rPDF — A quiet place to read PDFs.",
    description:
      "A fast, minimal, native PDF reader for Windows. Built in Rust with GPUI and hayro. Free and open source.",
    images: [
      {
        url: "/projects/rpdf/og-image.png",
        width: 1200,
        height: 630,
        alt: SCREENSHOT_ALT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "rPDF — A quiet place to read PDFs.",
    description:
      "A fast, minimal, native PDF reader for Windows. Built in Rust with GPUI and hayro. Free and open source.",
    images: ["/projects/rpdf/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: [
      { url: "/projects/rpdf/icon.svg", type: "image/svg+xml" },
      { url: "/projects/rpdf/favicon.ico", sizes: "any", type: "image/x-icon" },
    ],
    shortcut: "/projects/rpdf/favicon.ico",
    apple: [{ url: "/projects/rpdf/icon-128.png", sizes: "128x128", type: "image/png" }],
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#0D0B09",
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "rPDF",
  description:
    "A fast, minimal, native PDF reader for Windows, built in Rust with GPUI and hayro.",
  operatingSystem: "Windows 10, Windows 11",
  applicationCategory: "UtilitiesApplication",
  softwareVersion: VERSION,
  license: LICENSE_URL,
  downloadUrl: INSTALLER.url,
  codeRepository: REPO_URL,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function RpdfRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} rpdf-html`}>
      <body className="rpdf-root">
        <noscript>
          <style>{`.rpdf-reveal,.rpdf-textgen-word{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
        <div className="isolate flex min-h-screen flex-col">{children}</div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
