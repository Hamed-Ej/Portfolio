"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/projects";

const categories: Record<string, string> = {
  portfolio: "Web",
  rpdf: "Desktop",
  "password-generator": "Web",
  "cli-chat-bot": "AI",
  "ai-agent": "AI",
  "telegram-rate-bot": "Automation",
};

function category(project: Project) {
  return categories[project.name.toLowerCase()] ?? "Other";
}

export function ProjectIndex({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState("All");
  const groups = ["All", ...new Set(projects.map(category))];
  const visible = projects.filter(project => filter === "All" || category(project) === filter);

  return (
    <div className="grid gap-6 md:grid-cols-[18%_1fr] md:gap-10">
      <div role="group" aria-label="Filter GitHub projects"
        className="flex flex-wrap gap-x-5 md:flex-col md:items-start md:border-t md:border-foreground/25 md:pt-5">
        {groups.map(group => (
          <button key={group} type="button" aria-pressed={filter === group} onClick={() => setFilter(group)}
            className="min-h-11 cursor-pointer text-lg tracking-tight text-foreground/70 hover:text-foreground aria-pressed:font-bold aria-pressed:text-foreground aria-pressed:underline decoration-[var(--signal)] decoration-2 underline-offset-6">
            {group}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? "repository" : "repositories"}</p>
      <div className="grid sm:grid-cols-2 gap-x-10 self-start">
        {visible.map(project => (
          <a key={project.name} href={project.url} target="_blank" rel="noopener noreferrer"
            className="group block border-t border-foreground/25 py-7 hover:border-foreground">
            <div className="flex justify-between items-center gap-3 mb-3">
              <h3 className="min-w-0 text-2xl tracking-tight font-semibold wrap-anywhere">{project.name}</h3>
              <ArrowUpRight aria-hidden className="shrink-0 transition-transform group-hover:text-[var(--signal)] motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
            </div>
            <p className="text-base leading-relaxed text-foreground/70">{project.desc}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
