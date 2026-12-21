// Regenerates public/projects/rpdf/og-image.png (1200x630) from the real screenshot,
// app icon, and self-hosted Geist fonts. Run with: node scripts/generate-rpdf-og.mjs
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import React from "react";
import { ImageResponse } from "next/og.js";

const root = process.cwd();
const fontsDir = join(root, "src", "app", "(rpdf)", "projects", "rpdf", "_fonts");

const [geistRegular, geistSemiBold, screenshot, icon] = await Promise.all([
  readFile(join(fontsDir, "Geist-Regular.ttf")),
  readFile(join(fontsDir, "Geist-SemiBold.ttf")),
  readFile(join(root, "public", "projects", "rpdf", "screenshot.png")),
  readFile(join(root, "public", "projects", "rpdf", "icon-128.png")),
]);

const screenshotUri = `data:image/png;base64,${screenshot.toString("base64")}`;
const iconUri = `data:image/png;base64,${icon.toString("base64")}`;

const h = React.createElement;

const card = h(
  "div",
  {
    style: {
      width: "100%",
      height: "100%",
      display: "flex",
      background: "#101113",
      color: "#F0F0F2",
      padding: "56px",
      gap: "44px",
      fontFamily: "Geist",
    },
  },
  h(
    "div",
    {
      style: {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        minWidth: 0,
      },
    },
    h(
      "div",
      { style: { display: "flex", alignItems: "center", gap: "14px" } },
      h("img", { src: iconUri, width: 52, height: 52, alt: "" }),
      h("div", { style: { fontSize: 34, fontWeight: 600, letterSpacing: -0.5 } }, "rPDF")
    ),
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: "18px" } },
      h(
        "div",
        { style: { fontSize: 62, fontWeight: 600, lineHeight: 1.04, letterSpacing: -2.2 } },
        "A quiet place to read PDFs."
      ),
      h(
        "div",
        { style: { fontSize: 22, lineHeight: 1.4, color: "#B0B1BA" } },
        "A fast, minimal, native PDF reader for Windows. Built in Rust with GPUI and hayro."
      )
    ),
    h(
      "div",
      { style: { display: "flex", fontSize: 17, color: "#B4CCFF", letterSpacing: 0.2 } },
      "v0.0.4 · Windows 10/11 x64 · MIT · Free and open source"
    )
  ),
  h(
    "div",
    {
      style: {
        width: 562,
        display: "flex",
        alignItems: "center",
      },
    },
    h(
      "div",
      {
        style: {
          width: "100%",
          display: "flex",
          padding: "6px",
          background: "#191A1D",
          border: "1px solid #35363C",
          borderRadius: 12,
        },
      },
      h("img", {
        src: screenshotUri,
        width: 548,
        height: 343,
        alt: "",
        style: { display: "block", borderRadius: 6 },
      })
    )
  )
);

const response = new ImageResponse(card, {
  width: 1200,
  height: 630,
  fonts: [
    { name: "Geist", data: geistRegular, weight: 400, style: "normal" },
    { name: "Geist", data: geistSemiBold, weight: 600, style: "normal" },
  ],
});

const buffer = Buffer.from(await response.arrayBuffer());
await writeFile(join(root, "public", "projects", "rpdf", "og-image.png"), buffer);
console.log(`Wrote public/projects/rpdf/og-image.png (${buffer.length} bytes)`);
