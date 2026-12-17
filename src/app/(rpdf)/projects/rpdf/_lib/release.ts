// Single place to update version, asset URLs, sizes, and checksums
// when a new rPDF release ships.

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ejbari.me";
export const CANONICAL_URL = `${SITE_URL}/projects/rpdf`;

export const REPO_URL = "https://github.com/Hamed-Ej/rpdf";
export const VERSION = "0.0.1";
export const RELEASE_DATE = "2026-12-17";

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
  size: "8.1 MB",
  bytes: 8132585,
  sha256: "e2dc14b3906c6d1b9a0730ace58e2c59c5f332eaa2d179929550a06176c23461",
} as const;

export const STANDALONE = {
  name: "rpdf.exe",
  url: `${REPO_URL}/releases/download/v${VERSION}/rpdf.exe`,
  size: "22.6 MB",
  bytes: 22631424,
  sha256: "efed89d49caffcbfcedcbda81ec285edd8f27da5d6de1d744ee1e5837079779a",
} as const;

export const CHECKSUMS_URL = `${REPO_URL}/releases/download/v${VERSION}/SHA256SUMS.txt`;

export const VERIFY_COMMAND = [
  "Get-FileHash .\\rPDF-Setup-0.0.1.exe -Algorithm SHA256",
  "Get-FileHash .\\rpdf.exe -Algorithm SHA256",
].join("\n");

export const SCREENSHOT_ALT =
  "rPDF reading a PDF in its dark theme, with the toolbar, tab bar, page thumbnail sidebar, and status bar visible.";
