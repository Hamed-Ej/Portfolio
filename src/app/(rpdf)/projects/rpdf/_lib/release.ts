// Single place to update version, asset URLs, sizes, and checksums
// when a new rPDF release ships.

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ejbari.me";
export const CANONICAL_URL = `${SITE_URL}/projects/rpdf`;

export const REPO_URL = "https://github.com/Hamed-Ej/rpdf";
export const VERSION = "0.0.4";
export const RELEASE_DATE = "2026-12-21";

export const RELEASES_URL = `${REPO_URL}/releases`;
export const RELEASE_TAG_URL = `${REPO_URL}/releases/tag/v${VERSION}`;
export const LATEST_RELEASE_URL = `${REPO_URL}/releases/latest`;
export const ISSUES_URL = `${REPO_URL}/issues`;
export const README_URL = `${REPO_URL}#readme`;
export const DESIGN_URL = `${REPO_URL}/blob/master/DESIGN.md`;
export const LICENSE_URL = `${REPO_URL}/blob/master/LICENSE`;
export const PLAN_URL = `${REPO_URL}/blob/master/PLAN.md`;
export const RELEASE_NOTES_URL = `${REPO_URL}/blob/master/docs/releases/v${VERSION}.md`;

export const INSTALLER = {
  name: `rPDF-Setup-${VERSION}.exe`,
  url: `${REPO_URL}/releases/download/v${VERSION}/rPDF-Setup-${VERSION}.exe`,
  size: "8.4 MB",
  bytes: 8352601,
  sha256: "5039924df955d770c9d0f409d05dfe0a0352e35a583ff0823a759225e0dfaab1",
} as const;

export const STANDALONE = {
  name: "rpdf.exe",
  url: `${REPO_URL}/releases/download/v${VERSION}/rpdf.exe`,
  size: "23.9 MB",
  bytes: 23865344,
  sha256: "97014978d486b1251d618dc74ecbcbf27c5403ab2910c91d08b2087aa7a513b8",
} as const;

export const CHECKSUMS_URL = `${REPO_URL}/releases/download/v${VERSION}/SHA256SUMS.txt`;

export const VERIFY_COMMAND = [
  `Get-FileHash .\\rPDF-Setup-${VERSION}.exe -Algorithm SHA256`,
  "Get-FileHash .\\rpdf.exe -Algorithm SHA256",
].join("\n");

export const SCREENSHOT_ALT =
  "rPDF reading a PDF in its dark theme, with the tab bar, compact toolbar, and page thumbnail sidebar visible.";
