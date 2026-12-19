export interface Project {
  name: string;
  desc: string;
  url: string;
}

// Last-resort fallback if the backend (which fetches the pinned repos from
// GitHub) is unreachable at build/request time.
export const fallbackProjects: Project[] = [
  { name: "Portfolio", desc: "Personal portfolio and blog: a Next.js frontend with a Flask + SQLite content API, self-hosted on a Freestyle VM.", url: "https://github.com/Hamed-Ej/Portfolio" },
  { name: "rpdf", desc: "A fast, minimal, native PDF reader for Windows built in Rust with GPUI and hayro.", url: "https://github.com/Hamed-Ej/rpdf" },
  { name: "Password-Generator", desc: "A flexible, user-friendly password generator with multiple generation modes, built with Python and Streamlit.", url: "https://github.com/Hamed-Ej/Password-Generator" },
  { name: "cli-chat-bot", desc: "A lightweight, terminal-based AI chatbot with streaming responses, token validation, automated conversation summarization, and token usage cost tracking.", url: "https://github.com/Hamed-Ej/cli-chat-bot" },
  { name: "ai-agent", desc: "A small chat-based function-calling agent with a tiny calculator utility.", url: "https://github.com/Hamed-Ej/ai-agent" },
  { name: "telegram-rate-bot", desc: "Hourly Telegram post of the Iranian free-market dollar (TGJU) and USDT (Exir) rates, deployed as a systemd timer on a Freestyle VM.", url: "https://github.com/Hamed-Ej/telegram-rate-bot" },
];

export async function getProjects(): Promise<Project[]> {
  const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
  try {
    const res = await fetch(`${backendUrl}/api/projects`, { next: { revalidate: 600 } });
    if (!res.ok) return fallbackProjects;
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) return data as Project[];
    return fallbackProjects;
  } catch {
    return fallbackProjects;
  }
}
