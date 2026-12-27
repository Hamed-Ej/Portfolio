import projectsData from "../../backend/app/projects.json";

export interface Project {
  name: string;
  desc: string;
  url: string;
}

// Last-resort fallback if the backend (which fetches the pinned repos from
// GitHub) is unreachable at build/request time. Shared with the backend.
export const fallbackProjects: Project[] = projectsData.fallbackProjects;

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
