export interface Post {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  cover_image?: string | null;
  lang?: string;
  status: string;
  published_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  content_md?: string;
  content_html?: string;
}

export function isRTL(post: Pick<Post, 'lang' | 'title'> & { content_md?: string }) {
  if (post.lang === 'fa') return true;
  if (post.lang === 'en') return false;
  // fallback detect
  const text = `${post.title} ${post.content_md || ''}`;
  return /[\u0600-\u06FF]/.test(text);
}

const backendUrl = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

const pageSize = 50;

export async function fetchPosts(page: number) {
  const offset = (page - 1) * pageSize;
  const res = await fetch(`${backendUrl}/api/posts?limit=${pageSize + 1}&offset=${offset}`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`Failed to load posts (${res.status})`);
  const posts = (await res.json()) as Post[];
  if (!Array.isArray(posts)) throw new Error("Invalid post list");
  return { posts: posts.slice(0, pageSize), hasNext: posts.length > pageSize };
}

export async function fetchPost(slug: string): Promise<Post | null> {
  const res = await fetch(`${backendUrl}/api/posts/${encodeURIComponent(slug)}`, { next: { revalidate: 60 } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to load post (${res.status})`);
  const post = (await res.json()) as Post;
  if (!post?.slug) throw new Error("Invalid post");
  return post;
}

export async function fetchAllSlugs(): Promise<string[]> {
  try {
    const res = await fetch(`${backendUrl}/api/posts-all-slugs`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const data = (await res.json()) as { slug: string }[];
    return data.map((d) => d.slug);
  } catch {
    return [];
  }
}
