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
  { group: "tabs", keys: ["Ctrl+Tab", "Ctrl+Shift+Tab"], action: "Switch between tabs" },

  // Reading
  { group: "reading", keys: ["←", "→", "↑", "↓"], action: "Navigate between pages" },
  {
    group: "reading",
    keys: ["Page Up", "Page Down", "Home", "End"],
    action: "Navigate through the document",
  },
  { group: "reading", keys: ["Wheel"], action: "Scroll through the document" },
  {
    group: "reading",
    keys: ["Scrollbar drag", "Track click"],
    action: "Navigate directly through the document",
  },
  {
    group: "reading",
    keys: ["Alt+←"],
    action: "Return to the previous page after following a link",
  },
  {
    group: "reading",
    keys: ["Esc"],
    action: "Exit fullscreen or focus mode, close search, or clear the selection",
  },

  // Zoom
  {
    group: "zoom",
    keys: ["Ctrl+=", "Ctrl+-"],
    action: "Zoom in or out (15% steps)",
  },
  { group: "zoom", keys: ["Ctrl+Wheel"], action: "Zoom around the pointer" },
  { group: "zoom", keys: ["Ctrl+0"], action: "Fit Width" },
  {
    group: "zoom",
    keys: ["Zoom dropdown"],
    action: "Select a preset, Fit Width, Fit Page, or enter a custom value",
  },

  // Sidebar & view
  { group: "sidebar", keys: ["Ctrl+B"], action: "Toggle the sidebar" },
  { group: "sidebar", keys: ["Ctrl+D"], action: "Bookmark the current page" },
  { group: "sidebar", keys: ["Ctrl+Shift+D"], action: "Switch page themes" },
  { group: "sidebar", keys: ["Ctrl+Shift+F"], action: "Toggle Focus Mode" },
  { group: "sidebar", keys: ["F11"], action: "Toggle Presentation Fullscreen" },
  { group: "sidebar", keys: ["↑", "↓"], action: "Navigate sidebar page selection" },
  { group: "sidebar", keys: ["Enter"], action: "Open the selected page" },
  { group: "sidebar", keys: ["Esc"], action: "Return focus to the document" },

  // Search
  { group: "search", keys: ["Ctrl+F"], action: "Open or focus search" },
  {
    group: "search",
    keys: ["Enter", "Shift+Enter", "↑", "↓"],
    action: "Navigate search results",
  },
  { group: "search", keys: ["Esc"], action: "Close search and clear highlights" },

  // Selection
  {
    group: "selection",
    keys: ["Drag", "Double-click", "Triple-click"],
    action: "Select text",
  },
  { group: "selection", keys: ["Ctrl+C"], action: "Copy selected text" },
  { group: "selection", keys: ["Ctrl+A"], action: "Select all text on the current page" },
];
