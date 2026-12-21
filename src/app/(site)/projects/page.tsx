import type { Metadata } from "next";
import GitHubTracker from "@/components/GitHubTracker";
import { FeaturedProject } from "@/components/FeaturedProject";
import { getProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "Explore Hamed Ejbari’s open-source apps, scripts, and developer tools.",
};

export default async function Projects() {
  const projects = await getProjects();
  return (
    <div className="folio interior py-14 md:py-20">
      <h1 className="site-title">Projects</h1>
      <FeaturedProject />
      <h2 className="text-3xl tracking-tight font-semibold mt-16 mb-8">On GitHub</h2>
      <div className="grid md:grid-cols-2 gap-x-14">
        {projects.map((project) => (
          <div key={project.name}>
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block border-t border-foreground/25 py-7 hover:border-[#ff602b] h-full"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-2xl tracking-tight font-semibold break-words">{project.name}</h3>
                <span className="text-xl group-hover:text-[#ff602b]">&rarr;</span>
              </div>
              <p className="text-base leading-relaxed text-foreground/70">{project.desc}</p>
            </a>
          </div>
        ))}
      </div>
      <GitHubTracker />
    </div>
  );
}
