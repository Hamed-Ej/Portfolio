import type { Locale, ShortcutGroupId } from "./content";

export type ShortcutGroup = Exclude<ShortcutGroupId, "all">;

export const SHORTCUT_GROUP_IDS: ShortcutGroupId[] = [
  "all",
  "tabs",
  "reading",
  "zoom",
  "sidebar",
  "search",
  "selection",
];

export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  "tabs",
  "reading",
  "zoom",
  "sidebar",
  "search",
  "selection",
];

export type ShortcutDef = {
  id: string;
  group: ShortcutGroup;
  action: Record<Locale, string>;
  keys: string[];
};

// Exact list from the rPDF README.
export const SHORTCUTS: ShortcutDef[] = [
  // Tabs & files
  {
    id: "open",
    group: "tabs",
    keys: ["Ctrl+O", "Ctrl+T", "+"],
    action: { en: "Open a PDF in a new tab", fa: "باز کردن PDF در زبانه جدید" },
  },
  {
    id: "close",
    group: "tabs",
    keys: ["Ctrl+W"],
    action: { en: "Close the current tab", fa: "بستن زبانه فعلی" },
  },
  {
    id: "switch-tabs",
    group: "tabs",
    keys: ["Ctrl+Tab", "Ctrl+Shift+Tab"],
    action: { en: "Switch between tabs", fa: "رفتن به زبانه بعدی / قبلی" },
  },

  // Reading
  {
    id: "page-arrows",
    group: "reading",
    keys: ["←", "→", "↑", "↓"],
    action: { en: "Navigate between pages", fa: "رفتن به صفحه قبلی یا بعدی" },
  },
  {
    id: "page-keys",
    group: "reading",
    keys: ["Page Up", "Page Down", "Home", "End"],
    action: { en: "Navigate through the document", fa: "صفحه قبلی / بعدی / اول / آخر" },
  },
  {
    id: "scroll",
    group: "reading",
    keys: ["Wheel"],
    action: { en: "Scroll through the document", fa: "پیمایش روان سند" },
  },
  {
    id: "pan",
    group: "reading",
    keys: ["Shift+Wheel"],
    action: { en: "Pan across a zoomed page", fa: "پیمایش افقی صفحه در حالت بزرگ‌نمایی" },
  },
  {
    id: "scrollbar",
    group: "reading",
    keys: ["Scrollbar drag", "Track click"],
    action: { en: "Navigate directly through the document", fa: "جابه‌جایی مستقیم در سند" },
  },
  {
    id: "back-link",
    group: "reading",
    keys: ["Alt+←"],
    action: {
      en: "Return to the previous page after following a link",
      fa: "بازگشت به صفحه قبل از دنبال کردن لینک",
    },
  },
  {
    id: "jump-page",
    group: "reading",
    keys: ["Ctrl+G"],
    action: { en: "Jump to a page", fa: "رفتن به شماره صفحه مشخص" },
  },
  {
    id: "escape",
    group: "reading",
    keys: ["Esc"],
    action: {
      en: "Exit fullscreen or focus mode, close search, or clear the selection",
      fa: "خروج از حالت تمام‌صفحه یا تمرکز، بستن جست‌وجو یا لغو انتخاب متن",
    },
  },

  // Zoom
  {
    id: "zoom-step",
    group: "zoom",
    keys: ["Ctrl+=", "Ctrl+-"],
    action: { en: "Zoom in or out (15% steps)", fa: "افزایش یا کاهش بزرگ‌نمایی با گام‌های ۱۵ درصدی" },
  },
  {
    id: "zoom-pointer",
    group: "zoom",
    keys: ["Ctrl+Wheel"],
    action: { en: "Zoom around the pointer", fa: "بزرگ‌نمایی حول موقعیت نشانگر ماوس" },
  },
  {
    id: "fit-width",
    group: "zoom",
    keys: ["Ctrl+0"],
    action: { en: "Fit Width", fa: "تنظیم متناسب با عرض صفحه" },
  },
  {
    id: "zoom-menu",
    group: "zoom",
    keys: ["Zoom dropdown"],
    action: {
      en: "Select a preset, Fit Width, Fit Page, or enter a custom value",
      fa: "انتخاب مقادیر آماده از ۵۰ تا ۴۰۰ درصد، تنظیم عرض یا کل صفحه و ورود مقدار دلخواه",
    },
  },

  // Sidebar & view
  {
    id: "commands",
    group: "sidebar",
    keys: ["Ctrl+K"],
    action: {
      en: "Open the command palette (actions, tabs, headings, pages)",
      fa: "باز کردن پالت فرمان (عملیات، زبانه‌ها، عنوان‌ها و صفحات)",
    },
  },
  {
    id: "theme-preview",
    group: "sidebar",
    keys: ["Ctrl+Shift+A"],
    action: {
      en: "Preview app themes, then Enter to save or Esc to cancel",
      fa: "پیش‌نمایش پوسته‌های برنامه؛ Enter برای ذخیره و Esc برای لغو",
    },
  },
  {
    id: "sidebar",
    group: "sidebar",
    keys: ["Ctrl+B"],
    action: { en: "Toggle the sidebar", fa: "باز یا بسته کردن نوار کناری و انتقال تمرکز به آن" },
  },
  {
    id: "bookmark",
    group: "sidebar",
    keys: ["Ctrl+D"],
    action: { en: "Bookmark the current page", fa: "افزودن یا حذف نشانک صفحه فعلی" },
  },
  {
    id: "themes",
    group: "sidebar",
    keys: ["Ctrl+Shift+D"],
    action: { en: "Switch page themes", fa: "تغییر پوسته صفحه" },
  },
  {
    id: "focus",
    group: "sidebar",
    keys: ["Ctrl+Shift+F"],
    action: { en: "Toggle Focus Mode", fa: "فعال یا غیرفعال کردن حالت تمرکز" },
  },
  {
    id: "fullscreen",
    group: "sidebar",
    keys: ["F11"],
    action: { en: "Toggle Presentation Fullscreen", fa: "فعال یا غیرفعال کردن حالت تمام‌صفحه" },
  },
  {
    id: "sidebar-move",
    group: "sidebar",
    keys: ["↑", "↓"],
    action: { en: "Move through pages, outline entries, bookmarks or search results", fa: "حرکت بین صفحات، فهرست مطالب، نشانک‌ها یا نتایج جست‌وجو" },
  },
  {
    id: "sidebar-open",
    group: "sidebar",
    keys: ["Enter"],
    action: { en: "Jump to the selected sidebar item", fa: "رفتن به مورد انتخاب‌شده در نوار کناری" },
  },
  {
    id: "sidebar-return",
    group: "sidebar",
    keys: ["Esc"],
    action: { en: "Return focus to the document", fa: "بازگرداندن تمرکز به سند" },
  },

  // Search
  {
    id: "search",
    group: "search",
    keys: ["Ctrl+F"],
    action: { en: "Open or focus search", fa: "باز کردن یا فعال کردن کادر جست‌وجو" },
  },
  {
    id: "search-results",
    group: "search",
    keys: ["Enter", "Shift+Enter", "↑", "↓"],
    action: { en: "Navigate search results", fa: "رفتن به نتیجه بعدی یا قبلی" },
  },
  {
    id: "search-close",
    group: "search",
    keys: ["Esc"],
    action: { en: "Close search and clear highlights", fa: "بستن جست‌وجو و حذف موارد مشخص‌شده" },
  },

  // Selection
  {
    id: "select",
    group: "selection",
    keys: ["Drag", "Double-click", "Triple-click"],
    action: { en: "Select text", fa: "انتخاب متن" },
  },
  {
    id: "copy",
    group: "selection",
    keys: ["Ctrl+C"],
    action: { en: "Copy selected text", fa: "کپی متن انتخاب‌شده" },
  },
  {
    id: "select-all",
    group: "selection",
    keys: ["Ctrl+A"],
    action: { en: "Select all text on the current page", fa: "انتخاب تمام متن صفحه فعلی" },
  },
  {
    id: "highlight",
    group: "selection",
    keys: ["Ctrl+Shift+H"],
    action: {
      en: "Highlight the selection or word, or remove its highlight",
      fa: "هایلایت کردن متن انتخاب‌شده یا کلمه، یا حذف هایلایت آن",
    },
  },
];

export const SHORTCUT_COUNT = SHORTCUTS.length;

export function getShortcutsFor(group: ShortcutGroupId) {
  if (group === "all") return SHORTCUTS;
  return SHORTCUTS.filter((shortcut) => shortcut.group === group);
}
