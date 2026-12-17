import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist.",
};

// Used for URLs that match no route at all. Because the app has two root
// layouts ((site) and (rpdf)), there is no shared layout to compose a 404
// from, so this file renders its own complete document with inline styles.
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0D0B09",
          color: "#F3ECE4",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: "32rem" }}>
          <p
            style={{
              margin: 0,
              fontFamily: "ui-monospace, Consolas, monospace",
              fontSize: "14px",
              color: "#FFA45C",
            }}
          >
            404
          </p>
          <h1
            style={{
              margin: "8px 0 0",
              fontSize: "36px",
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            Page not found.
          </h1>
          <p style={{ margin: "16px 0 0", fontSize: "16px", lineHeight: 1.6, color: "#9C8F83" }}>
            The page you are looking for does not exist or has moved.
          </p>
          <div style={{ marginTop: "28px", display: "flex", flexWrap: "wrap", gap: "12px" }}>
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: "44px",
                padding: "0 20px",
                borderRadius: "9px",
                background: "#FF7A1A",
                color: "#1A0D02",
                fontSize: "15px",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Go to ejbari.me
            </Link>
            <Link
              href="/projects/rpdf"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: "44px",
                padding: "0 20px",
                borderRadius: "9px",
                border: "1px solid #30271F",
                color: "#F3ECE4",
                fontSize: "15px",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Open rPDF
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
