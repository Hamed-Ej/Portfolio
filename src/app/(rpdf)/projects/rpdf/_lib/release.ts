// Single place to update version, asset URLs, sizes, and checksums
// when a new rPDF release ships.

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ejbari.me";
export const CANONICAL_URL = `${SITE_URL}/projects/rpdf`;

export const REPO_URL = "https://github.com/Hamed-Ej/rpdf";
export const VERSION = "0.0.3";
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
  size: "8.3 MB",
  bytes: 8307582,
  sha256: "710770cec5a65684d5cbd15be1bc36cf24dd8e4de7ba427f2b7f18e94bfe4315",
} as const;

export const STANDALONE = {
  name: "rpdf.exe",
  url: `${REPO_URL}/releases/download/v${VERSION}/rpdf.exe`,
  size: "23.8 MB",
  bytes: 23753216,
  sha256: "bb83789cf2c585573138d73784ff903c7d75b0f2c91d9d2986b3f277207e8480",
} as const;

export const CHECKSUMS_URL = `${REPO_URL}/releases/download/v${VERSION}/SHA256SUMS.txt`;

export const VERIFY_COMMAND = [
  `Get-FileHash .\\rPDF-Setup-${VERSION}.exe -Algorithm SHA256`,
  "Get-FileHash .\\rpdf.exe -Algorithm SHA256",
].join("\n");

export const SCREENSHOT_ALT =
  "rPDF reading a PDF in its dark theme, with the toolbar, tab bar, page thumbnail sidebar, and status bar visible.";
