import "../navigation.css";
import { RoutePulse } from "@/components/RoutePulse";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./projects/rpdf/rpdf.css";
import { ThemeProvider } from "@/components/ThemeProvider";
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

const vazirmatn = localFont({
  src: [
    {
      path: "./projects/rpdf/_fonts/Vazirmatn-Variable.ttf",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-vazirmatn",
  display: "swap",
});

const title = "rPDF — Native PDF Reader for Windows";
const description =
  "rPDF is a native PDF reader for Windows built with Rust, GPUI, and hayro. Features include tile-based rendering, smooth zoom, tabs, text search, highlighter annotations in six colours, bookmarks, page and community themes, and Focus Mode.";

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
    "native application",
    "open source",
  ],
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    type: "website",
    url: CANONICAL_URL,
    siteName: "rPDF",
    locale: "en_US",
    title: "rPDF — Native PDF Reader for Windows",
    description: "A native, open-source PDF reader for Windows. Built with Rust, GPUI, and hayro.",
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
    title: "rPDF — Native PDF Reader for Windows",
    description: "A native, open-source PDF reader for Windows. Built with Rust, GPUI, and hayro.",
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6f4" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "rPDF",
  description: "rPDF is a native PDF reader for Windows, built with Rust, GPUI, and hayro.",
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
    <html
      lang="en"
      dir="ltr"
      data-locale="en"
      suppressHydrationWarning
      className={`${geist.variable} ${vazirmatn.variable} rpdf-html`}
    >
      <body className="rpdf-root">
        <RoutePulse />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <div className="isolate flex min-h-screen flex-col">{children}</div>
        </ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
