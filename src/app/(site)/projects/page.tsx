import type { ResolvingMetadata } from "next";
import { ProjectIndex } from "./ProjectIndex";
import GitHubTracker from "@/components/GitHubTracker";
import { FeaturedProject } from "@/components/FeaturedProject";
import { getProjects } from "@/lib/projects";
import { pageMetadata } from "../metadata";

export function generateMetadata(_: unknown, parent: ResolvingMetadata) {
  return pageMetadata(parent, {
    path: "/projects",
    title: "Projects",
    description: "Explore Hamed Ejbari’s open-source apps, scripts, and developer tools.",
  });
}

export default async function Projects() {
  const projects = await getProjects();
  return (
    <div className="folio interior py-14 md:py-20">
      <h1 className="site-title">Projects</h1>
      <FeaturedProject />
      <h2 className="text-3xl tracking-tight font-semibold mt-16 mb-8">On GitHub</h2>
      <ProjectIndex projects={projects} />
      <GitHubTracker />
    </div>
  );
}
