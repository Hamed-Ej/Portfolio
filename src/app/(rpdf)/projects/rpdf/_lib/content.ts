import { INSTALLER, RELEASE_NOTES_URL, STANDALONE, VERSION } from "./release";

const persianMb = (size: string) =>
  size.split(" ")[0].replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
const installerMbFa = persianMb(INSTALLER.size);
const standaloneMbFa = persianMb(STANDALONE.size);

export type Locale = "en" | "fa";

export type FeatureId =
  | "native"
  | "render"
  | "zoom"
  | "highlight"
  | "tabs"
  | "sidebar"
  | "search"
  | "themes"
  | "focus"
  | "keyboard";

export type DiveId = "paper" | "sharp" | "reach";

export type ShortcutGroupId =
  | "all"
  | "tabs"
  | "reading"
  | "zoom"
  | "sidebar"
  | "search"
  | "selection";

type LinkItem = {
  label: string;
  href: string;
  external?: boolean;
};

type TechItem = {
  label: string;
  href?: string;
};

type FeatureItem = {
  id: FeatureId;
  title: string;
  body: string;
};

type DeepDiveText = {
  tabLabel: string;
  title: string;
  alt: string;
  lead: string;
  body: string;
  points: string[];
};

export type RpdfCopy = {
  meta: {
    localeLabel: string;
    switchLabel: string;
    themeLabel: string;
    openMenu: string;
    closeMenu: string;
    newTab: string;
    skipToContent: string;
  };
  seo: {
    title: string;
    description: string;
    socialTitle: string;
    socialDescription: string;
    keywords: string[];
  };
  nav: {
    home: string;
    links: LinkItem[];
    inside: LinkItem;
    download: string;
    github: string;
    mobileNav: string;
    primaryNav: string;
    version: string;
    mobileNote: string;
  };
  hero: {
    badge: string;
    badgePlatform: string;
    titleTop: string;
    titleBottom: string;
    titleAccent: string;
    body: string;
    download: string;
    downloadMenuLabel: string;
    source: string;
    meta: string[];
    previewLabel: string;
    previewMeta: string;
    viewFullSize: string;
    lightboxTitle: string;
    lightboxDescription: string;
    closeScreenshot: string;
    figureAlt: string;
    galleryCommandsAlt: string;
    galleryThemeAlt: string;
    galleryLightAlt: string;
    screenshotRegionLabel: string;
    stampNumber: string;
    stampLabel: string;
    stageCaption: string;
  };
  downloadMenu: {
    installer: string;
    installerMeta: string;
    standalone: string;
    standaloneMeta: string;
    checksums: string;
    checksumsMeta: string;
    notes: string;
    notesMeta: string;
    latest: string;
    latestMeta: string;
  };
  marqueeLabel: string;
  marquee: string[];
  statsLabel: string;
  stats: { value: string; label: string }[];
  craft: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    body: string;
    aside: string;
    typical: {
      eyebrow: string;
      title: string;
      layers: string[];
    };
    native: {
      eyebrow: string;
      title: string;
      layers: string[];
    };
  };
  features: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    body: string;
    items: FeatureItem[];
  };
  featureVisuals: {
    zeroStats: { value: string; label: string }[];
    renderScale: string[];
    zoomValue: string;
    zoomChip: string;
    sidebarTabs: string[];
    searchLabel: string;
    searchKeys: string;
    themeNames: string[];
    highlightColors: string[];
    keyboardKeys: string[];
  };
  deepDives: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    body: string;
    insideLabel: string;
    figureLabel: string;
    caption: string;
    tabs: Record<DiveId, DeepDiveText>;
  };
  engineering: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    body: string;
    builtWith: string;
    tech: TechItem[];
    items: { title: string; body: string }[];
  };
  shortcuts: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    body: string;
    searchLabel: string;
    searchPlaceholder: string;
    filterLabel: string;
    total: string;
    showingTemplate: string;
    badge: string;
    emptyTitle: string;
    clearFilters: string;
    tabLabels: Record<ShortcutGroupId, string>;
    note: string;
  };
  download: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    version: string;
    body: string;
    installerLabel: string;
    installerMeta: string;
    standaloneLabel: string;
    standaloneMeta: string;
    checksums: string;
    releaseNotes: string;
    latest: string;
    installTitle: string;
    installIntro: string;
    installSteps: string[];
    verifyTitle: string;
    verifyBody: string;
    verifyFileLink: string;
    installerChecksumLabel: string;
    standaloneChecksumLabel: string;
    installerCopyLabel: string;
    standaloneCopyLabel: string;
    commandLabel: string;
    commandCopyLabel: string;
    copy: string;
    copied: string;
    copyFailed: string;
    copyToClipboard: string;
    copiedToClipboard: string;
    notes: string;
  };
  notes: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    body: string;
    items: { title: string; body: string; code?: string }[];
  };
  openSource: {
    eyebrow: string;
    titleTop: string;
    titleAccent: string;
    body: string;
    paragraphs: string[];
    primary: string;
    secondary: string;
    links: LinkItem[];
  };
  footer: {
    tagline: string;
    columns: { title: string; links: LinkItem[] }[];
    license: string;
    copyright: string;
    fontName: string;
    fontLicense: string;
    backToTop: string;
  };
};

const SHARED = {
  repo: "https://github.com/Hamed-Ej/rpdf",
  issues: "https://github.com/Hamed-Ej/rpdf/issues",
  releases: "https://github.com/Hamed-Ej/rpdf/releases",
  readme: "https://github.com/Hamed-Ej/rpdf#readme",
  design: "https://github.com/Hamed-Ej/rpdf/blob/master/DESIGN.md",
  license: "https://github.com/Hamed-Ej/rpdf/blob/master/LICENSE",
  releaseNotes: RELEASE_NOTES_URL,
  latest: "https://github.com/Hamed-Ej/rpdf/releases/latest",
} as const;

export const en: RpdfCopy = {
  meta: {
    localeLabel: "Language",
    switchLabel: "Switch language",
    themeLabel: "Toggle light and dark theme",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    newTab: " (opens in a new tab)",
    skipToContent: "Skip to content",
  },
  seo: {
    title: "rPDF — Native PDF Reader for Windows",
    description:
      "rPDF is a native PDF reader for Windows built with Rust, GPUI, and hayro. Features include tile-based rendering, smooth zoom, tabs, text search, highlighter annotations in six colours, bookmarks, page and community themes, and Focus Mode.",
    socialTitle: "rPDF — Native PDF Reader for Windows",
    socialDescription:
      "A native, open-source PDF reader for Windows. Built with Rust, GPUI, and hayro.",
    keywords: [
      "rPDF",
      "PDF reader",
      "Windows PDF reader",
      "Rust",
      "GPUI",
      "hayro",
      "highlighter annotations",
      "PDF themes",
      "native application",
      "open source",
    ],
  },
  nav: {
    home: "rPDF, back to top",
    links: [
      { label: "Features", href: "#features" },
      { label: "Performance", href: "#performance" },
      { label: "Shortcuts", href: "#shortcuts" },
      { label: "Download", href: "#download" },
    ],
    inside: { label: "Inside rPDF", href: "#deep-dives" },
    download: "Download",
    github: "GitHub",
    mobileNav: "Mobile",
    primaryNav: "Primary",
    version: `v${VERSION}`,
    mobileNote: `v${VERSION} · Windows 10/11 x64 · MIT`,
  },
  hero: {
    badge: `rPDF v${VERSION} · Automatic updates`,
    badgePlatform: "Windows 10/11 x64 · MIT",
    titleTop: "A PDF reader",
    titleBottom: "built for",
    titleAccent: "Windows.",
    body: "rPDF is a native PDF reader built with Rust, GPUI, and hayro. It combines a GPU-rendered interface with a pure-Rust PDF rendering engine. No WebView. No bundled Chromium. No external PDF libraries.",
    download: "Download for Windows",
    downloadMenuLabel: "More download options",
    source: "View on GitHub",
    meta: ["Free & open source", "MIT License", `${INSTALLER.size} installer`, `${STANDALONE.size} executable`],
    previewLabel: "Application preview",
    previewMeta: "rPDF · Windows 10/11 · QOI specification",
    viewFullSize: "View full size",
    lightboxTitle: "rPDF — application preview",
    lightboxDescription:
      "Full-size views of rPDF displaying the QOI specification, including the command palette, theme preview, and light theme.",
    closeScreenshot: "Close screenshot",
    figureAlt:
      "rPDF reading a PDF in its dark Graphite theme, with the tab bar, compact toolbar, and page thumbnail sidebar visible.",
    galleryCommandsAlt:
      "rPDF command palette open over the reader, listing actions with their keyboard shortcuts.",
    galleryThemeAlt:
      "rPDF theme preview picker open over the reader in the light interface.",
    galleryLightAlt:
      "rPDF reading a PDF in its light theme, with the tab bar, compact toolbar, and page thumbnail sidebar visible.",
    screenshotRegionLabel: "rPDF screenshot. Scroll horizontally to pan on small screens.",
    stampNumber: "0",
    stampLabel: "WebViews",
    stageCaption: "rPDF displaying the QOI specification in its dark interface.",
  },
  downloadMenu: {
    installer: "Windows installer",
    installerMeta: `${INSTALLER.name} · ${INSTALLER.size}`,
    standalone: "Standalone executable",
    standaloneMeta: `rpdf.exe · ${STANDALONE.size}`,
    checksums: "SHA-256 checksums",
    checksumsMeta: "SHA256SUMS.txt",
    notes: "Release notes",
    notesMeta: `rPDF v${VERSION}`,
    latest: "Latest release",
    latestMeta: "GitHub",
  },
  marqueeLabel: "rPDF at a glance",
  marquee: [
    "Rust 2024",
    "GPUI 0.3",
    "hayro",
    "Geist",
    "MIT License",
    `${STANDALONE.size} executable`,
    `${INSTALLER.size} installer`,
    "Windows 10/11 x64",
    "Highlights in 6 colours",
    "Community themes",
    "No WebView",
    "No bundled Chromium",
    "29 keyboard shortcuts",
  ],
  statsLabel: "rPDF in numbers",
  stats: [
    { value: `~${STANDALONE.size}`, label: "Executable size" },
    { value: "100%", label: "GPU-rendered interface" },
    { value: "0", label: "WebViews and bundled browsers" },
    { value: "MIT", label: "License" },
  ],
  craft: {
    eyebrow: "Overview",
    titleTop: "A native approach",
    titleAccent: "to reading PDFs.",
    body: `Many desktop applications rely on embedded browser engines for their interface. rPDF takes a different approach: a native Rust application with a GPU-rendered interface and a pure-Rust PDF rendering engine. The result is an executable of approximately ${STANDALONE.size}.`,
    aside:
      "A GPU-rendered interface built with GPUI. No WebView, bundled Chromium, or system PDF libraries.",
    typical: {
      eyebrow: "Typical architecture",
      title: "An embedded browser",
      layers: [
        "Bundled web engine and runtime",
        "Browser processes and WebView layers",
        "Interface rendered through web technologies",
      ],
    },
    native: {
      eyebrow: "rPDF architecture",
      title: "Native application",
      layers: [
        `Native Rust executable, ~${STANDALONE.size}`,
        "GPU-rendered interface using GPUI",
        "PDF rendering powered by hayro",
      ],
    },
  },
  features: {
    eyebrow: "Features",
    titleTop: "Everything you need to",
    titleAccent: "read and navigate PDFs.",
    body: "Open documents, navigate pages, search text, highlight passages, manage bookmarks, and customize your reading view with page and community themes.",
    items: [
      {
        id: "native",
        title: "Native architecture",
        body: "A GPU-rendered interface built with GPUI. No WebView, bundled Chromium, or system PDF libraries.",
      },
      {
        id: "render",
        title: "High-resolution rendering",
        body: "Pages are rendered using tiles at the required scale, keeping text and graphics sharp across different zoom levels.",
      },
      {
        id: "zoom",
        title: "Precise zoom controls",
        body: "Zoom around the pointer with Ctrl+Wheel. Pan across wide pages with Shift+Wheel, a sideways swipe or the bottom scrollbar. Resizing keeps your reading column in view.",
      },
      {
        id: "highlight",
        title: "Highlighter annotations",
        body: "Select text or a word and press Ctrl+Shift+H, click the toolbar marker, or use More → Highlight selection. Choose from six colours; highlights persist per document without modifying the PDF.",
      },
      {
        id: "tabs",
        title: "Tabs and drag-and-drop",
        body: "Open documents in separate tabs using the file picker, command line, or drag-and-drop. Each tab maintains its own page, zoom level, and search state.",
      },
      {
        id: "sidebar",
        title: "Document sidebar",
        body: "Access Pages, Outline, Bookmarks, and Search from a single resizable sidebar. Page thumbnails indicate your current position and provide direct navigation.",
      },
      {
        id: "search",
        title: "Text search and selection",
        body: "Search brings each match into view, even on zoomed pages. Drag a selection toward any edge to keep selecting as the page scrolls.",
      },
      {
        id: "themes",
        title: "Page and community themes",
        body: "Choose Normal, Dim, Dark, or Sepia for document pages and thumbnails. Settings adds System and community palettes such as Catppuccin, Nord, Gruvbox, Solarized, and Tokyo Night, with a matching taskbar icon.",
      },
      {
        id: "focus",
        title: "Focus mode and fullscreen",
        body: "Hide the toolbar, sidebar, and floating status with Focus Mode. Switch to fullscreen when you want the document to fill the screen.",
      },
      {
        id: "keyboard",
        title: "Keyboard controls",
        body: "Use keyboard shortcuts for navigation, zoom, search, bookmarks, highlights, themes, and window controls.",
      },
    ],
  },
  featureVisuals: {
    zeroStats: [
      { value: "0", label: "WebViews" },
      { value: "0", label: "Bundled Chromium" },
      { value: "0", label: "System PDF libraries" },
    ],
    renderScale: ["50%", "100%", "400%"],
    zoomValue: "125%",
    zoomChip: "Ctrl + Wheel",
    sidebarTabs: ["Pages", "Outline", "Bookmarks", "Search"],
    searchLabel: "Search",
    searchKeys: "Ctrl+F",
    themeNames: ["Normal", "Dim", "Dark", "Sepia"],
    highlightColors: ["#f5c84b", "#6fcf7d", "#62a8f7", "#f58bb5", "#a78bfa", "#ff9a52"],
    keyboardKeys: ["Ctrl+O", "Ctrl+F", "Ctrl+D", "Ctrl+Shift+H", "Ctrl+Shift+F", "F11", "Ctrl+Tab", "Ctrl+C", "Esc"],
  },
  deepDives: {
    eyebrow: "Application details",
    titleTop: "A closer look at",
    titleAccent: "rPDF.",
    body: "Three details from the rPDF interface.",
    insideLabel: "Inside rPDF",
    figureLabel: "Actual application",
    caption: "Screenshots from the Windows app.",
    tabs: {
      paper: {
        tabLabel: "Page themes and focus",
        title: "Page themes and focus",
        alt: "rPDF window crop showing the title bar, toolbar, page tabs, and thumbnail sidebar framing the page.",
        lead: "Choose Normal, Dim, Dark, or Sepia for document pages and thumbnails. Settings adds System and community palettes such as Catppuccin, Nord, Gruvbox, Solarized, and Tokyo Night for the application interface.",
        body: "Focus Mode (Ctrl+Shift+F) hides the toolbar, sidebar, and floating status while keeping the window frame. Presentation Fullscreen (F11) displays only the page.",
        points: [
          "Four page themes",
          "Community themes and System in Settings",
          "Focus Mode and Presentation Fullscreen",
          "Responsive toolbar that adapts to window width",
        ],
      },
      sharp: {
        tabLabel: "Rendering and zoom",
        title: "Rendering and zoom",
        alt: "The QOI specification page rendered sharply at 170% zoom in rPDF, with crisp text and diagrams.",
        lead: "rPDF renders document pages as tiles at the effective display scale (layout scale × DPR). Tiles are drawn at their native pixel size once rendering settles, avoiding unnecessary image stretching.",
        body: "Zoom transitions are eased and maintain the current reading position. Ctrl+Wheel zooms around the pointer and updates as you scroll.",
        points: [
          "Fit Width and Fit Page",
          "Zoom presets from 50% to 400%",
          "Custom zoom values",
          "15% steps using Ctrl+= and Ctrl+-",
          "Reduced-motion support",
        ],
      },
      reach: {
        tabLabel: "Document navigation",
        title: "Document navigation",
        alt: "rPDF sidebar crop showing the Pages, Outline, and Bookmarks tabs and a thumbnail of the current page.",
        lead: "Pages, Outline, Bookmarks, and Search are available from one resizable sidebar (196–340 px). Thumbnails indicate the current page and allow direct navigation.",
        body: "Search provides live results with highlighted matches. Select text using the mouse and copy it with Ctrl+C.",
        points: [
          "Live search results",
          "Text selection and copying",
          "Keyboard shortcuts for reading controls",
        ],
      },
    },
  },
  engineering: {
    eyebrow: "Performance",
    titleTop: "How rPDF",
    titleAccent: "works.",
    body: "A look at the implementation behind rPDF. No synthetic benchmark claims or unsupported performance figures.",
    builtWith: "Built with",
    tech: [
      { label: "Rust 2024" },
      { label: "GPUI 0.3", href: "https://gpui.rs" },
      { label: "hayro", href: "https://github.com/LaurenzV/hayro" },
      { label: "Geist" },
      { label: "Inno Setup 6", href: "https://jrsoftware.org/isinfo.php" },
    ],
    items: [
      {
        title: "Background rendering",
        body: "Pages are rendered as exact-scale tiles using persistent worker pools. Results are delivered in batches to reduce unnecessary UI work.",
      },
      {
        title: "Efficient frame rendering",
        body: "Cached layouts, shared strings, embedded icons, and idle-frame skipping reduce the work required to draw the interface.",
      },
      {
        title: "Controlled memory usage",
        body: "LRU caches, lazy text extraction, trimmed search indexes, and immediate texture release when tabs close help keep memory usage bounded.",
      },
      {
        title: "Optimized pixel processing",
        body: "Page themes use cached light pixels, lookup tables, and direct BGRA operations to reduce processing overhead.",
      },
      {
        title: "Compact executable",
        body: `Thin LTO and symbol stripping keep the release executable at approximately ${STANDALONE.size}.`,
      },
    ],
  },
  shortcuts: {
    eyebrow: "Keyboard shortcuts",
    titleTop: "Keyboard",
    titleAccent: "shortcuts.",
    body: `Browse all 32 shortcuts available in rPDF v${VERSION}. Search by action or key, or filter by category.`,
    searchLabel: "Search shortcuts",
    searchPlaceholder: "Search by action or key...",
    filterLabel: "Filter shortcuts by group",
    total: "32 shortcuts",
    showingTemplate: "Showing {visible} of {total}",
    badge: `Complete shortcut reference · v${VERSION}`,
    emptyTitle: "No matching shortcuts.",
    clearFilters: "Clear search and filters",
    tabLabels: {
      all: "All",
      tabs: "Tabs & files",
      reading: "Reading",
      zoom: "Zoom",
      sidebar: "Sidebar & view",
      search: "Search",
      selection: "Selection",
    },
    note: "The page field navigates when you press Enter. Typing a digit replaces the current value. Custom zoom values can be entered directly in the zoom dropdown. Editable actions can be rebound in Settings → Shortcuts; conflicts offer a one-click overwrite swap.",
  },
  download: {
    eyebrow: "Download",
    titleTop: "Get rPDF for",
    titleAccent: "Windows.",
    version: `Version ${VERSION} · Windows 10/11 x64`,
    body: "Upgrading from an earlier version? Install this release once. Future updates download automatically and take effect the next time you open rPDF.",
    installerLabel: "Download installer",
    installerMeta: `${INSTALLER.name} · ${INSTALLER.size}`,
    standaloneLabel: "Standalone executable",
    standaloneMeta: `rpdf.exe · ${STANDALONE.size}`,
    checksums: "SHA-256 checksums",
    releaseNotes: "Release notes",
    latest: "Latest release",
    installTitle: "Install and uninstall",
    installIntro: "Requires 64-bit Windows 10 or 11. No additional runtime is required.",
    installSteps: [
      `Run ${INSTALLER.name} to install the application.`,
      "Installs per-user to %LOCALAPPDATA%\\Programs\\rPDF without requiring administrator privileges.",
      "Adds a Start Menu shortcut and an optional Desktop shortcut.",
      "Registers rpdf.exe under Windows App Paths.",
      "rPDF checks for updates at launch and every six hours. To check now, open More → Settings → Check for updates.",
      "Uninstall from Settings → Apps.",
    ],
    verifyTitle: "Verify your download",
    verifyBody:
      "Use SHA-256 checksums to verify that your downloaded files match the published releases.",
    verifyFileLink: "SHA256SUMS.txt",
    installerChecksumLabel: `${INSTALLER.name}`,
    standaloneChecksumLabel: "rpdf.exe",
    installerCopyLabel: "Copy installer SHA-256 checksum",
    standaloneCopyLabel: "Copy standalone SHA-256 checksum",
    commandLabel: "PowerShell",
    commandCopyLabel: "Copy PowerShell verification command",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Copy failed",
    copyToClipboard: "Copy to clipboard",
    copiedToClipboard: "Copied to clipboard",
    notes:
      "MIT licensed · Source on GitHub · No account required. Documents are processed locally.",
  },
  notes: {
    eyebrow: "Current limitations",
    titleTop: "Current",
    titleAccent: "limitations.",
    body: `rPDF v${VERSION} is an early release. The following features are not currently supported.`,
    items: [
      {
        title: "PDF editing",
        body: "rPDF is a reader, not a full PDF editor. Highlighter annotations are supported, but general notes, form filling, page editing, digital signatures, and redaction are not.",
      },
      {
        title: "OCR",
        body: "Image-to-text recognition is not currently available.",
      },
      {
        title: "Password-protected documents",
        body: "Opening password-protected PDFs is not currently supported.",
      },
      {
        title: "Two-page view",
        body: "A side-by-side, two-page spread layout is not currently available.",
      },
      {
        title: "Cloud synchronization",
        body: "rPDF does not include cloud synchronization, user accounts, or collaboration features. Reading positions are stored locally on the device in",
        code: "%APPDATA%\\rpdf\\state.json",
      },
      {
        title: "Platform support",
        body: "Currently available for Windows 10 and 11 (64-bit). macOS, Linux, mobile, web, and browser extensions are not supported.",
      },
    ],
  },
  openSource: {
    eyebrow: "Open source",
    titleTop: "Built in the",
    titleAccent: "open.",
    body: "rPDF is released under the MIT License and built with Rust.",
    paragraphs: [
      "The source code, design notes, and release history are available on GitHub. Explore the implementation, build the application yourself, or contribute through the issue tracker.",
      "No account is required to download or use rPDF.",
    ],
    primary: "View source code",
    secondary: "Report an issue",
    links: [
      { label: "GitHub repository", href: SHARED.repo, external: true },
      { label: "Issue tracker", href: SHARED.issues, external: true },
      { label: "Releases", href: SHARED.releases, external: true },
      { label: "README", href: SHARED.readme, external: true },
      { label: "Design system", href: SHARED.design, external: true },
      { label: "Release notes", href: SHARED.releaseNotes, external: true },
    ],
  },
  footer: {
    tagline:
      "A native PDF reader for Windows, built with Rust, GPUI, and hayro. Free and open source under the MIT License.",
    columns: [
      {
        title: "Product",
        links: [
          { label: "Features", href: "#features" },
          { label: "Download", href: "#download" },
          { label: "Shortcuts", href: "#shortcuts" },
        ],
      },
      {
        title: "Project",
        links: [
          { label: "GitHub", href: SHARED.repo, external: true },
          { label: "Releases", href: SHARED.releases, external: true },
          { label: "Issues", href: SHARED.issues, external: true },
          { label: "License", href: SHARED.license, external: true },
        ],
      },
      {
        title: "Resources",
        links: [
          { label: "README", href: SHARED.readme, external: true },
          { label: "Design system", href: SHARED.design, external: true },
          { label: "Release notes", href: SHARED.releaseNotes, external: true },
        ],
      },
    ],
    license: "Released under the MIT License.",
    copyright: "© 2026 hamed",
    fontName: "Geist",
    fontLicense: "SIL Open Font License",
    backToTop: "Back to top",
  },
};

export const fa: RpdfCopy = {
  meta: {
    localeLabel: "زبان",
    switchLabel: "تغییر زبان",
    themeLabel: "تغییر پوسته روشن و تاریک",
    openMenu: "باز کردن منو",
    closeMenu: "بستن منو",
    newTab: " (در زبانه جدید باز می‌شود)",
    skipToContent: "رفتن به محتوای اصلی",
  },
  seo: {
    title: "rPDF — نرم‌افزار اختصاصی ویندوز برای مطالعه PDF",
    description:
      "rPDF یک نرم‌افزار متن‌باز برای مطالعه فایل‌های PDF در ویندوز است که با Rust، GPUI و hayro توسعه داده شده است. از قابلیت‌های آن می‌توان به رندر مبتنی بر Tile، بزرگ‌نمایی روان، زبانه‌ها، جست‌وجوی متن، هایلایت‌گذاری متن با شش رنگ، نشانک‌ها، پوسته‌های صفحه، پوسته‌های اجتماعی و حالت تمرکز اشاره کرد.",
    socialTitle: "rPDF — نرم‌افزار مطالعه PDF برای ویندوز",
    socialDescription:
      "یک PDF Reader اختصاصی ویندوز، رایگان و متن‌باز؛ توسعه‌یافته با Rust، GPUI و hayro.",
    keywords: [
      "rPDF",
      "نرم‌افزار PDF",
      "PDF Reader",
      "مطالعه PDF در ویندوز",
      "هایلایت متن",
      "پوسته PDF",
      "Rust",
      "GPUI",
      "hayro",
      "نرم‌افزار اختصاصی ویندوز",
      "متن‌باز",
    ],
  },
  nav: {
    home: "rPDF، بازگشت به بالا",
    links: [
      { label: "امکانات", href: "#features" },
      { label: "عملکرد", href: "#performance" },
      { label: "میانبرها", href: "#shortcuts" },
      { label: "دانلود", href: "#download" },
    ],
    inside: { label: "درون rPDF", href: "#deep-dives" },
    download: "دانلود",
    github: "گیت‌هاب",
    mobileNav: "منوی موبایل",
    primaryNav: "منوی اصلی",
    version: `نسخه ${VERSION}`,
    mobileNote: `نسخه ${VERSION} · ویندوز ۱۰ و ۱۱ · مجوز MIT`,
  },
  hero: {
    badge: `نسخه ${VERSION} با به‌روزرسانی خودکار`,
    badgePlatform: "ویندوز ۱۰ و ۱۱ · مجوز MIT",
    titleTop: "یک PDF Reader",
    titleBottom: "اختصاصی",
    titleAccent: "ویندوز.",
    body: "rPDF یک نرم‌افزار سبک و اختصاصی ویندوز برای مطالعه فایل‌های PDF است که با Rust، GPUI و hayro توسعه داده شده است. رابط کاربری با GPU رندر می‌شود و پردازش PDF به کمک یک موتور کاملاً نوشته‌شده با Rust انجام می‌گیرد. بدون WebView، بدون Chromium و بدون وابستگی به کتابخانه‌های PDF سیستم.",
    download: "دانلود برای ویندوز",
    downloadMenuLabel: "گزینه‌های بیشتر دانلود",
    source: "مشاهده در گیت‌هاب",
    meta: [
      "رایگان و متن‌باز",
      "مجوز MIT",
      `نصب‌کننده ${installerMbFa} مگابایتی`,
      `فایل اجرایی حدود ${standaloneMbFa} مگابایت`,
    ],
    previewLabel: "نمای واقعی نرم‌افزار",
    previewMeta: "rPDF · ویندوز ۱۰ و ۱۱ · سند QOI",
    viewFullSize: "مشاهده تصویر در اندازه اصلی",
    lightboxTitle: "rPDF — نمای واقعی نرم‌افزار",
    lightboxDescription: "نماهای اندازه کامل rPDF هنگام نمایش سند QOI، شامل پالت فرمان، پیش‌نمایش پوسته و پوسته روشن.",
    closeScreenshot: "بستن تصویر",
    figureAlt: "نمایی از rPDF هنگام مطالعه مشخصات فرمت QOI با پوسته تیره.",
    galleryCommandsAlt: "پالت فرمان rPDF که روی محیط مطالعه باز شده و فهرست عملیات با میانبرهای صفحه‌کلید را نشان می‌دهد.",
    galleryThemeAlt: "انتخاب‌گر پیش‌نمایش پوسته rPDF که روی محیط مطالعه در رابط روشن باز شده است.",
    galleryLightAlt: "نمایی از rPDF هنگام مطالعه سند با پوسته روشن، نوار زبانه، نوار ابزار فشرده و نوار کناری بندانگشتی.",
    screenshotRegionLabel:
      "تصویر rPDF. برای جابه‌جایی در صفحه‌های کوچک، افقی اسکرول کنید.",
    stampNumber: "۰",
    stampLabel: "WebView",
    stageCaption: "rPDF در حال نمایش سند QOI در رابط تیره.",
  },
  downloadMenu: {
    installer: "نسخه نصب‌کننده ویندوز",
    installerMeta: `${INSTALLER.name} · ${installerMbFa} مگابایت`,
    standalone: "فایل اجرایی مستقل",
    standaloneMeta: `rpdf.exe · ${standaloneMbFa} مگابایت`,
    checksums: "مقادیر SHA-256",
    checksumsMeta: "SHA256SUMS.txt",
    notes: "یادداشت‌های انتشار",
    notesMeta: `rPDF v${VERSION}`,
    latest: "آخرین نسخه",
    latestMeta: "گیت‌هاب",
  },
  marqueeLabel: "rPDF در یک نگاه",
  marquee: [
    "Rust 2024",
    "GPUI 0.3",
    "hayro",
    "Geist",
    "مجوز MIT",
    `فایل اجرایی حدود ${standaloneMbFa} مگابایت`,
    `نصب‌کننده ${installerMbFa} مگابایتی`,
    "ویندوز ۱۰ و ۱۱",
    "هایلایت با ۶ رنگ",
    "پوسته‌های اجتماعی",
    "بدون WebView",
    "بدون Chromium همراه",
    "۲۹ میانبر صفحه‌کلید",
  ],
  statsLabel: "آمار محصول rPDF",
  stats: [
    { value: `حدود ${standaloneMbFa} مگابایت`, label: "حجم فایل اجرایی" },
    { value: "۱۰۰٪", label: "رندر رابط کاربری با GPU" },
    { value: "صفر", label: "WebView و مرورگر همراه" },
    { value: "مجوز MIT", label: "رایگان و متن‌باز" },
  ],
  craft: {
    eyebrow: "رویکرد ما",
    titleTop: "مطالعه PDF نباید به پیچیدگی",
    titleAccent: "یک مرورگر باشد.",
    body: `بسیاری از نرم‌افزارهای دسکتاپ برای نمایش رابط کاربری خود از موتورهای مرورگر استفاده می‌کنند. rPDF رویکرد متفاوتی دارد: یک نرم‌افزار اختصاصی ویندوز مبتنی بر Rust، با رابط کاربری GPU-rendered و موتور پردازش PDF مستقل. حجم فایل اجرایی این نرم‌افزار حدود ${standaloneMbFa} مگابایت است.`,
    aside:
      "رابط کاربری با GPUI و به کمک GPU رندر می‌شود. بدون WebView، بدون Chromium همراه و بدون وابستگی به کتابخانه‌های PDF سیستم.",
    typical: {
      eyebrow: "معماری رایج",
      title: "یک مرورگر در دل نرم‌افزار",
      layers: [
        "موتور وب و محیط اجرایی همراه",
        "پردازش‌های مرورگر و لایه‌های WebView",
        "نمایش رابط کاربری با فناوری‌های وب",
      ],
    },
    native: {
      eyebrow: "معماری rPDF",
      title: "نرم‌افزار اختصاصی ویندوز",
      layers: [
        `فایل اجرایی مبتنی بر Rust با حجم حدود ${standaloneMbFa} مگابایت`,
        "رابط کاربری GPU-rendered با GPUI",
        "پردازش فایل‌های PDF با موتور hayro",
      ],
    },
  },
  features: {
    eyebrow: "امکانات",
    titleTop: "ابزارهای موردنیاز برای مطالعه و",
    titleAccent: "مدیریت اسناد PDF.",
    body: "فایل‌های خود را باز کنید، بین صفحات جابه‌جا شوید، متن جست‌وجو کنید، بخش‌های موردنظر را هایلایت کنید و از نشانک‌ها و پوسته‌های صفحه و اجتماعی استفاده کنید.",
    items: [
      {
        id: "native",
        title: "معماری نرم‌افزار اختصاصی ویندوز",
        body: "رابط کاربری با GPUI و به کمک GPU رندر می‌شود. بدون WebView، بدون Chromium همراه و بدون وابستگی به کتابخانه‌های PDF سیستم.",
      },
      {
        id: "render",
        title: "نمایش واضح در هر بزرگ‌نمایی",
        body: "صفحات به‌صورت Tile و متناسب با مقیاس نمایش رندر می‌شوند تا متن و جزئیات در بزرگ‌نمایی‌های مختلف وضوح خود را حفظ کنند.",
      },
      {
        id: "zoom",
        title: "بزرگ‌نمایی دقیق",
        body: "با Ctrl+Wheel روی محل نشانگر بزرگ‌نمایی کنید. برای پیمایش افقی از Shift+Wheel، حرکت افقی روی تاچ‌پد یا نوار پایین صفحه استفاده کنید.",
      },
      {
        id: "highlight",
        title: "هایلایت‌گذاری متن",
        body: "متن یا کلمه موردنظر را انتخاب کنید و با Ctrl+Shift+H، دکمه نشانگر در نوار ابزار یا گزینه Highlight selection آن را هایلایت کنید. شش رنگ در دسترس است و هایلایت‌ها بدون تغییر فایل PDF در وضعیت برنامه ذخیره می‌شوند.",
      },
      {
        id: "tabs",
        title: "زبانه‌ها و کشیدن و رها کردن",
        body: "فایل‌های PDF را از طریق انتخاب‌گر فایل، خط فرمان یا کشیدن و رها کردن باز کنید. هر زبانه وضعیت مستقل خود را از نظر صفحه، بزرگ‌نمایی و جست‌وجو حفظ می‌کند.",
      },
      {
        id: "sidebar",
        title: "نوار کناری اسناد",
        body: "بخش‌های صفحات، فهرست مطالب، نشانک‌ها و جست‌وجو در یک نوار کناری قابل تغییر اندازه قرار دارند. تصاویر بندانگشتی، صفحه فعلی را مشخص می‌کنند و امکان رفتن مستقیم به صفحات دیگر را فراهم می‌کنند.",
      },
      {
        id: "search",
        title: "جست‌وجو و انتخاب متن",
        body: "متن اسناد را جست‌وجو کنید، نتایج را به‌صورت زنده ببینید و موارد پیدا‌شده را با رنگ مشخص دنبال کنید. همچنین می‌توانید متن را با ماوس انتخاب و به‌صورت متن ساده کپی کنید.",
      },
      {
        id: "themes",
        title: "پوسته‌های صفحه و اجتماعی",
        body: "برای صفحات سند و تصاویر بندانگشتی یکی از حالت‌های Normal، Dim، Dark یا Sepia را انتخاب کنید. در بخش Settings نیز پوسته System و پوسته‌های اجتماعی مانند Catppuccin، Nord، Gruvbox، Solarized و Tokyo Night همراه با آیکون هماهنگ نوار وظیفه در دسترس هستند.",
      },
      {
        id: "focus",
        title: "حالت تمرکز و تمام‌صفحه",
        body: "در حالت تمرکز، نوار ابزار، نوار کناری و نشانگر شناور وضعیت پنهان می‌شوند. در حالت تمام‌صفحه نیز فقط محتوای سند نمایش داده می‌شود.",
      },
      {
        id: "keyboard",
        title: "کنترل با صفحه‌کلید",
        body: "برای جابه‌جایی بین صفحات، بزرگ‌نمایی، جست‌وجو، مدیریت نشانک‌ها، هایلایت‌گذاری، تغییر پوسته و کنترل محیط برنامه از میانبرهای صفحه‌کلید استفاده کنید.",
      },
    ],
  },
  featureVisuals: {
    zeroStats: [
      { value: "صفر", label: "WebView" },
      { value: "صفر", label: "Chromium همراه" },
      { value: "صفر", label: "کتابخانه PDF سیستم" },
    ],
    renderScale: ["۵۰٪", "۱۰۰٪", "۴۰۰٪"],
    zoomValue: "۱۲۵٪",
    zoomChip: "Ctrl + Wheel",
    sidebarTabs: ["صفحات", "فهرست مطالب", "نشانک‌ها", "جست‌وجو"],
    searchLabel: "جست‌وجو",
    searchKeys: "Ctrl+F",
    themeNames: ["Normal", "Dim", "Dark", "Sepia"],
    highlightColors: ["#f5c84b", "#6fcf7d", "#62a8f7", "#f58bb5", "#a78bfa", "#ff9a52"],
    keyboardKeys: ["Ctrl+O", "Ctrl+F", "Ctrl+D", "Ctrl+Shift+H", "Ctrl+Shift+F", "F11", "Ctrl+Tab", "Ctrl+C", "Esc"],
  },
  deepDives: {
    eyebrow: "نگاهی به داخل rPDF",
    titleTop: "نگاهی نزدیک‌تر به",
    titleAccent: "محیط rPDF.",
    body: "سه بخش از رابط کاربری rPDF.",
    insideLabel: "نگاهی به داخل rPDF",
    figureLabel: "محیط واقعی نرم‌افزار",
    caption: "تصاویر ثبت‌شده از نسخهٔ ویندوز rPDF.",
    tabs: {
      paper: {
        tabLabel: "پوسته‌های نمایش",
        title: "پوسته‌های نمایش و حالت تمرکز",
        alt: "برش پنجره rPDF که نوار عنوان، نوار ابزار، زبانه‌های سند و نوار کناری بندانگشتی را در حاشیه صفحه نشان می‌دهد.",
        lead: "صفحات اسناد را در چهار حالت Normal، Dim، Dark و Sepia نمایش دهید. در بخش Settings نیز پوسته System و پوسته‌های اجتماعی مانند Catppuccin، Nord، Gruvbox، Solarized و Tokyo Night برای رابط کاربری در دسترس هستند.",
        body: "حالت تمرکز (Ctrl+Shift+F) نوار ابزار، نوار کناری و نشانگر شناور وضعیت را پنهان می‌کند، اما قاب پنجره را حفظ می‌کند. حالت تمام‌صفحه (F11) صفحه را در تمام فضای نمایش قرار می‌دهد.",
        points: [
          "چهار پوسته برای صفحات",
          "پوسته‌های اجتماعی و System در Settings",
          "حالت تمرکز و نمایش تمام‌صفحه",
          "نوار ابزار تطبیق‌پذیر با اندازه پنجره",
        ],
      },
      sharp: {
        tabLabel: "رندر صفحات",
        title: "رندر و بزرگ‌نمایی",
        alt: "صفحه سند QOI در بزرگ‌نمایی ۱۷۰٪ در rPDF، با متن و نمودارهای واضح.",
        lead: "صفحات به‌صورت Tile و متناسب با مقیاس مؤثر نمایش (layout.scale × DPR) رندر می‌شوند. پس از تثبیت بزرگ‌نمایی، هر بخش در اندازه واقعی پیکسلی خود نمایش داده می‌شود تا از کشیدگی و تاری تصویر جلوگیری شود.",
        body: "تغییر میزان بزرگ‌نمایی به‌صورت تدریجی انجام می‌شود و موقعیت فعلی مطالعه حفظ می‌شود. با Ctrl+Wheel نیز می‌توانید حول موقعیت نشانگر ماوس بزرگ‌نمایی کنید.",
        points: [
          "تنظیم متناسب با عرض یا کل صفحه",
          "مقادیر آماده از ۵۰ تا ۴۰۰ درصد",
          "ورود مقدار دلخواه",
          "تغییرات ۱۵ درصدی با Ctrl+= و Ctrl+-",
          "پشتیبانی از تنظیمات کاهش حرکت",
        ],
      },
      reach: {
        tabLabel: "مدیریت و پیمایش اسناد",
        title: "پیمایش و مدیریت اسناد",
        alt: "برش نوار کناری rPDF با زبانه‌های صفحات، فهرست مطالب، نشانک‌ها و جست‌وجو و بندانگشتی صفحه فعلی.",
        lead: "بخش‌های صفحات، فهرست مطالب، نشانک‌ها و جست‌وجو در یک نوار کناری با عرض قابل تنظیم (۱۹۶ تا ۳۴۰ پیکسل) قرار دارند. تصویر بندانگشتی صفحه فعلی با رنگ نارنجی مشخص می‌شود و با انتخاب هر تصویر می‌توانید مستقیماً به آن صفحه بروید.",
        body: "نتایج جست‌وجو به‌صورت زنده نمایش داده می‌شوند و بخش‌های پیدا‌شده با رنگ مشخص می‌شوند. متن را با ماوس انتخاب کنید و با Ctrl+C کپی کنید.",
        points: [
          "نمایش زنده نتایج جست‌وجو",
          "انتخاب و کپی متن",
          "میانبر صفحه‌کلید برای ابزارهای مطالعه",
        ],
      },
    },
  },
  engineering: {
    eyebrow: "عملکرد",
    titleTop: "جزئیات فنی پشت",
    titleAccent: "rPDF.",
    body: "نگاهی به نحوه پیاده‌سازی rPDF؛ بدون آمار ساختگی و ادعاهای تأییدنشده.",
    builtWith: "فناوری‌ها",
    tech: [
      { label: "Rust 2024" },
      { label: "GPUI 0.3", href: "https://gpui.rs" },
      { label: "hayro", href: "https://github.com/LaurenzV/hayro" },
      { label: "Geist" },
      { label: "Inno Setup 6", href: "https://jrsoftware.org/isinfo.php" },
    ],
    items: [
      {
        title: "پردازش خارج از رشته رابط کاربری",
        body: "صفحات به‌صورت Tile و متناسب با مقیاس نمایش، در Worker Poolهای پایدار پردازش می‌شوند. نتایج به‌صورت دسته‌ای به رابط کاربری ارسال می‌شوند تا از پردازش‌های غیرضروری جلوگیری شود.",
      },
      {
        title: "کاهش پردازش فریم‌ها",
        body: "استفاده از Layoutهای ذخیره‌شده، رشته‌های اشتراکی، آیکون‌های داخلی و توقف رندر در زمان بی‌کاری، هزینه پردازش رابط کاربری را کاهش می‌دهد.",
      },
      {
        title: "مدیریت حافظه",
        body: "استفاده از LRU Cache، استخراج تنبل متن، محدودسازی شاخص‌های جست‌وجو و آزادسازی فوری بافت‌های گرافیکی هنگام بسته‌شدن زبانه‌ها، به مدیریت مصرف حافظه کمک می‌کند.",
      },
      {
        title: "پردازش بهینه پیکسل‌ها",
        body: "پوسته‌های صفحات با استفاده از پیکسل‌های روشن ذخیره‌شده، جدول‌های جست‌وجو و عملیات مستقیم BGRA پردازش می‌شوند.",
      },
      {
        title: "حجم کم فایل اجرایی",
        body: `استفاده از Thin LTO و حذف نمادهای غیرضروری، حجم فایل اجرایی نسخه انتشار را در حدود ${standaloneMbFa} مگابایت نگه می‌دارد.`,
      },
    ],
  },
  shortcuts: {
    eyebrow: "میانبرهای صفحه‌کلید",
    titleTop: "فهرست کامل",
    titleAccent: "میانبرها.",
    body: `تمام ۳۲ میانبر نسخه ${VERSION} را مشاهده کنید. می‌توانید بر اساس نام عملیات یا کلید میانبر جست‌وجو کنید و میانبرها را بر اساس دسته‌بندی فیلتر کنید.`,
    searchLabel: "جست‌وجو در میانبرها",
    searchPlaceholder: "نام عملیات یا کلید میانبر را وارد کنید...",
    filterLabel: "فیلتر میانبرها بر اساس دسته‌بندی",
    total: "۳۲ میانبر",
    showingTemplate: "نمایش {visible} مورد از {total} میانبر",
    badge: `فهرست کامل · نسخه ${VERSION}`,
    emptyTitle: "میانبری با این مشخصات پیدا نشد.",
    clearFilters: "پاک کردن جست‌وجو و فیلترها",
    tabLabels: {
      all: "همه",
      tabs: "فایل و زبانه‌ها",
      reading: "مطالعه",
      zoom: "بزرگ‌نمایی",
      sidebar: "نوار کناری و نمایش",
      search: "جست‌وجو",
      selection: "انتخاب متن",
    },
    note: "برای رفتن به شماره صفحه موردنظر، پس از وارد کردن مقدار Enter را فشار دهید. با وارد کردن اولین رقم، مقدار قبلی جایگزین می‌شود. در منوی بزرگ‌نمایی نیز می‌توانید مقدار دلخواه را وارد کنید. عملیات قابل ویرایش را می‌توانید از مسیر تنظیمات ← میانبرهای صفحه‌کلید تغییر دهید؛ در صورت تداخل، گزینه Overwrite میانبر را با یک کلیک جابه‌جا می‌کند.",
  },
  download: {
    eyebrow: "دریافت نرم‌افزار",
    titleTop: "دانلود rPDF برای",
    titleAccent: "ویندوز.",
    version: `نسخه ${VERSION} · ویندوز ۱۰ و ۱۱ · نسخه ۶۴ بیتی`,
    body: "اگر از نسخه‌های قبلی استفاده می‌کنید، این نسخه را یک بار نصب کنید. به‌روزرسانی‌های بعدی به‌صورت خودکار دانلود می‌شوند و با اجرای دوبارهٔ rPDF اعمال می‌شوند.",
    installerLabel: "دانلود نسخه نصب‌کننده",
    installerMeta: `${INSTALLER.name} · ${installerMbFa} مگابایت`,
    standaloneLabel: "دانلود فایل اجرایی مستقل",
    standaloneMeta: `rpdf.exe · ${standaloneMbFa} مگابایت`,
    checksums: "مقادیر SHA-256",
    releaseNotes: "تغییرات نسخه",
    latest: "آخرین انتشار",
    installTitle: "نصب و حذف نرم‌افزار",
    installIntro:
      "نیازمند ویندوز ۱۰ یا ۱۱ نسخه ۶۴ بیتی است. به نصب پیش‌نیاز اضافی نیازی ندارد.",
    installSteps: [
      `فایل ${INSTALLER.name} را اجرا کنید.`,
      "نرم‌افزار در مسیر %LOCALAPPDATA%\\Programs\\rPDF و برای حساب کاربری فعلی نصب می‌شود.",
      "برای نصب نیازی به دسترسی Administrator نیست.",
      "میانبر منوی Start و در صورت انتخاب، میانبر دسکتاپ ایجاد می‌شود.",
      "فایل rpdf.exe در Windows App Paths ثبت می‌شود.",
      "برنامه هنگام اجرا و هر شش ساعت به‌روزرسانی‌ها را بررسی می‌کند. برای بررسی دستی، در Settings گزینهٔ Check for updates را انتخاب کنید.",
      "برای حذف نرم‌افزار به Settings → Apps مراجعه کنید.",
    ],
    verifyTitle: "بررسی صحت فایل دانلودشده",
    verifyBody:
      "با مقایسه مقدار SHA-256 فایل دانلودشده و مقدار منتشرشده، از صحت فایل اطمینان حاصل کنید.",
    verifyFileLink: "SHA256SUMS.txt",
    installerChecksumLabel: `${INSTALLER.name}`,
    standaloneChecksumLabel: "rpdf.exe",
    installerCopyLabel: "کپی مقدار SHA-256 نسخه نصب‌کننده",
    standaloneCopyLabel: "کپی مقدار SHA-256 فایل اجرایی مستقل",
    commandLabel: "دستورهای PowerShell",
    commandCopyLabel: "کپی دستور بررسی PowerShell",
    copy: "کپی",
    copied: "کپی شد",
    copyFailed: "کپی نشد",
    copyToClipboard: "کپی در حافظه موقت",
    copiedToClipboard: "در حافظه موقت کپی شد",
    notes:
      "دارای مجوز MIT · کد منبع در گیت‌هاب · بدون نیاز به ساخت حساب کاربری. فایل‌ها روی دستگاه شما پردازش می‌شوند.",
  },
  notes: {
    eyebrow: "موارد قابل توجه",
    titleTop: "چه قابلیت‌هایی هنوز",
    titleAccent: "در دسترس نیستند؟",
    body: `rPDF نسخه ${VERSION} هنوز در مراحل اولیه توسعه قرار دارد. قابلیت‌های زیر در این نسخه ارائه نشده‌اند.`,
    items: [
      {
        title: "ویرایش فایل‌های PDF",
        body: "rPDF یک PDF Reader است، نه یک ویرایشگر کامل PDF. هایلایت‌گذاری متن پشتیبانی می‌شود، اما افزودن یادداشت، تکمیل فرم‌ها، ویرایش صفحات، امضای دیجیتال و حذف اطلاعات از سند هنوز پشتیبانی نمی‌شوند.",
      },
      {
        title: "OCR",
        body: "قابلیت تشخیص و استخراج متن از تصاویر (OCR) در دسترس نیست.",
      },
      {
        title: "فایل‌های دارای رمز عبور",
        body: "باز کردن فایل‌های PDF محافظت‌شده با رمز عبور در نسخه فعلی پشتیبانی نمی‌شود.",
      },
      {
        title: "نمایش دوصفحه‌ای",
        body: "نمایش هم‌زمان دو صفحه در کنار یکدیگر هنوز در دسترس نیست و برای نسخه‌های آینده در نظر گرفته شده است.",
      },
      {
        title: "همگام‌سازی ابری",
        body: "rPDF از همگام‌سازی ابری، حساب کاربری و همکاری گروهی پشتیبانی نمی‌کند. موقعیت مطالعه روی همان دستگاه ذخیره می‌شود. مسیر ذخیره وضعیت برنامه:",
        code: "%APPDATA%\\rpdf\\state.json",
      },
      {
        title: "پشتیبانی از سیستم‌عامل‌ها",
        body: "در حال حاضر فقط ویندوز ۱۰ و ۱۱ نسخه ۶۴ بیتی پشتیبانی می‌شوند. نسخه‌های macOS، Linux، موبایل، وب و افزونه مرورگر ارائه نشده‌اند.",
      },
    ],
  },
  openSource: {
    eyebrow: "متن‌باز",
    titleTop: "توسعه‌یافته به‌صورت",
    titleAccent: "متن‌باز.",
    body: "rPDF با Rust توسعه داده شده و تحت مجوز MIT منتشر می‌شود.",
    paragraphs: [
      "کد منبع، مستندات طراحی و تاریخچه انتشار نرم‌افزار در گیت‌هاب در دسترس هستند. می‌توانید کد را بررسی کنید، نرم‌افزار را بسازید یا از طریق ثبت Issue در توسعه آن مشارکت کنید.",
      "برای دانلود و استفاده از rPDF نیازی به ساخت حساب کاربری ندارید.",
    ],
    primary: "مشاهده کد منبع",
    secondary: "گزارش مشکل",
    links: [
      { label: "مخزن گیت‌هاب", href: SHARED.repo, external: true },
      { label: "گزارش مشکلات", href: SHARED.issues, external: true },
      { label: "نسخه‌های منتشرشده", href: SHARED.releases, external: true },
      { label: "راهنمای پروژه", href: SHARED.readme, external: true },
      { label: "سیستم طراحی", href: SHARED.design, external: true },
      { label: "یادداشت‌های انتشار", href: SHARED.releaseNotes, external: true },
    ],
  },
  footer: {
    tagline:
      "یک نرم‌افزار اختصاصی ویندوز برای مطالعه فایل‌های PDF، توسعه‌یافته با Rust، GPUI و hayro. رایگان و متن‌باز تحت مجوز MIT.",
    columns: [
      {
        title: "محصول",
        links: [
          { label: "امکانات", href: "#features" },
          { label: "دانلود", href: "#download" },
          { label: "میانبرها", href: "#shortcuts" },
        ],
      },
      {
        title: "پروژه",
        links: [
          { label: "گیت‌هاب", href: SHARED.repo, external: true },
          { label: "نسخه‌های منتشرشده", href: SHARED.releases, external: true },
          { label: "مشکلات", href: SHARED.issues, external: true },
          { label: "مجوز", href: SHARED.license, external: true },
        ],
      },
      {
        title: "منابع",
        links: [
          { label: "راهنمای پروژه", href: SHARED.readme, external: true },
          { label: "سیستم طراحی", href: SHARED.design, external: true },
          { label: "یادداشت‌های انتشار", href: SHARED.releaseNotes, external: true },
        ],
      },
    ],
    license: "انتشار تحت مجوز MIT.",
    copyright: "© 2026 hamed",
    fontName: "فونت Geist",
    fontLicense: "مجوز SIL Open Font License",
    backToTop: "بازگشت به بالای صفحه",
  },
};

export const COPY: Record<Locale, RpdfCopy> = { en, fa };
