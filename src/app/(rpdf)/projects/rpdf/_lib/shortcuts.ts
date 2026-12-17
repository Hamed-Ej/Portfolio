export type ShortcutGroupId =
  | "tabs"
  | "reading"
  | "zoom"
  | "sidebar"
  | "search"
  | "selection";

export const SHORTCUT_GROUPS: { id: ShortcutGroupId; label: string }[] = [
  { id: "tabs", label: "Tabs & files" },
  { id: "reading", label: "Reading" },
  { id: "zoom", label: "Zoom" },
  { id: "sidebar", label: "Sidebar & view" },
  { id: "search", label: "Search" },
  { id: "selection", label: "Selection" },
];

export type Shortcut = {
  group: ShortcutGroupId;
  keys: string[];
  action: string;
};

// Exact list from the rPDF README.
export const SHORTCUTS: Shortcut[] = [
  // Tabs & files
  { group: "tabs", keys: ["Ctrl+O", "Ctrl+T", "+"], action: "Open a PDF in a new tab" },
  { group: "tabs", keys: ["Ctrl+W"], action: "Close the current tab" },
  { group: "tabs", keys: ["Ctrl+Tab", "Ctrl+Shift+Tab"], action: "Next / previous tab" },

  // Reading
  { group: "reading", keys: ["←", "→", "↑", "↓"], action: "Previous / next page" },
  {
    group: "reading",
    keys: ["Page Up", "Page Down", "Home", "End"],
    action: "Previous / next / first / last page",
  },
  { group: "reading", keys: ["Wheel"], action: "Smooth scroll (eased, trackpads included)" },
  {
    group: "reading",
    keys: ["Scrollbar drag", "Track click"],
    action: "Scrub the document directly",
  },
  { group: "reading", keys: ["Alt+←"], action: "Return to the page before a link jump" },
  {
    group: "reading",
    keys: ["Esc"],
    action: "Exit fullscreen or focus mode, close search, or clear the selection",
  },

  // Zoom
  {
    group: "zoom",
    keys: ["Ctrl+=", "Ctrl+-"],
    action: "Zoom in / out (15% steps, eased animation)",
  },
  { group: "zoom", keys: ["Ctrl+wheel"], action: "Zoom anchored at the pointer" },
  { group: "zoom", keys: ["Ctrl+0"], action: "Fit width" },
  {
    group: "zoom",
    keys: ["Zoom dropdown"],
    action: "Presets 50–400%, Fit width, Fit page, Enter zoom…",
  },

  // Sidebar & view
  { group: "sidebar", keys: ["Ctrl+B"], action: "Open / close the sidebar (and focus it)" },
  { group: "sidebar", keys: ["Ctrl+D"], action: "Toggle a bookmark on the current page" },
  {
    group: "sidebar",
    keys: ["Ctrl+Shift+D"],
    action: "Cycle the page theme (Normal → Dim → Dark → Sepia)",
  },
  { group: "sidebar", keys: ["Ctrl+Shift+F"], action: "Toggle windowed focus mode" },
  { group: "sidebar", keys: ["F11"], action: "Toggle presentation fullscreen" },
  { group: "sidebar", keys: ["↑", "↓"], action: "Move the page selection in the sidebar" },
  { group: "sidebar", keys: ["Enter"], action: "Jump to the selected page in the sidebar" },
  { group: "sidebar", keys: ["Esc"], action: "Return focus to the page from the sidebar" },

  // Search
  { group: "search", keys: ["Ctrl+F"], action: "Open / focus inline search" },
  {
    group: "search",
    keys: ["Enter", "Shift+Enter", "↑", "↓"],
    action: "Next / previous hit in search",
  },
  { group: "search", keys: ["Esc"], action: "Close search and clear highlights" },

  // Selection
  {
    group: "selection",
    keys: ["Drag", "Double-click", "Triple-click"],
    action: "Select text on a page",
  },
  { group: "selection", keys: ["Ctrl+C"], action: "Copy the selection" },
  { group: "selection", keys: ["Ctrl+A"], action: "Select all text on the current page" },
];
