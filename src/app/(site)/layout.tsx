import "../navigation.css";
import Link from "next/link";
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Lalezar, Space_Grotesk } from "next/font/google";
import "../globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display" });

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

const lalezar = Lalezar({
  weight: "400",
  subsets: ["arabic"],
  display: "swap",
  variable: "--font-lalezar",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ejbari.me";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Hamed Ejbari | Developer and Health Teacher",
    template: "%s | Hamed Ejbari",
  },
  description: "I teach health in Zahedan, Iran, and build open-source software, from Python scripts to a PDF reader for Windows.",
  authors: [{ name: "Hamed Ejbari", url: siteUrl }],
  creator: "Hamed Ejbari",
  publisher: "Hamed Ejbari",
  keywords: ["Hamed Ejbari", "health teacher", "Zahedan", "software developer", "Linux", "Python", "portfolio"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Hamed Ejbari",
    locale: "en_US",
    title: "Hamed Ejbari | Developer and Health Teacher",
    description: "I teach health in Zahedan, Iran, and build open-source software, from Python scripts to a PDF reader for Windows.",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@hamed138282",
    title: "Hamed Ejbari | Developer and Health Teacher",
    description: "I teach health in Zahedan, Iran, and build open-source software, from Python scripts to a PDF reader for Windows.",
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    shortcut: "/favicon.svg",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Hamed Ejbari",
  url: siteUrl,
  jobTitle: ["Developer", "Health Teacher"],
  address: { "@type": "PostalAddress", addressLocality: "Zahedan", addressCountry: "IR" },
  sameAs: ["https://github.com/Hamed-Ej", "https://t.me/hamedejbari", "https://instagram.com/hamedejbary", "https://x.com/hamed138282"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full ${display.variable} ${jetbrains.variable} ${lalezar.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://ghchart.rshah.org" />
        <link rel="dns-prefetch" href="https://ghchart.rshah.org" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col font-mono bg-background text-foreground" suppressHydrationWarning>
        <ThemeProvider>
          <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 bg-foreground text-background px-3 py-1 text-xs uppercase tracking-widest z-[100]">
            Skip to content
          </a>
          <Navbar />
          <main id="main-content" className="max-w-[1360px] mx-auto px-6 flex-grow w-full">
            {children}
          </main>
          <footer className="border-t border-foreground/15 mt-16">
            <div className="max-w-[1360px] mx-auto px-6 py-8 flex justify-between items-center text-xs sm:text-sm text-foreground/70 [font-family:var(--font-display)]">
              <span>&copy; {new Date().getFullYear()} Hamed Ejbari</span>
              <Link href="/#location" className="hover:underline">Zahedan, Iran</Link>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
