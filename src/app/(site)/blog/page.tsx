import type { ResolvingMetadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchPosts, isRTL } from "@/lib/blog";
import { pageMetadata } from "../metadata";

type BlogProps = {
  searchParams: Promise<{ page?: string | string[] }>;
};

async function pageNumber(searchParams: BlogProps["searchParams"]) {
  const raw = (await searchParams).page ?? "1";
  if (typeof raw !== "string" || !/^[1-9]\d{0,9}$/.test(raw)) notFound();
  return Number(raw);
}

export async function generateMetadata({ searchParams }: BlogProps, parent: ResolvingMetadata) {
  const page = await pageNumber(searchParams);
  return pageMetadata(parent, {
    path: page === 1 ? "/blog" : `/blog?page=${page}`,
    title: page === 1 ? "Blog" : `Blog – Page ${page}`,
    description: "Hamed Ejbari writes about software development, health, and teaching.",
  });
}

export default async function BlogPage({ searchParams }: BlogProps) {
  const page = await pageNumber(searchParams);
  const { posts, hasNext } = await fetchPosts(page);
  if (page > 1 && !posts.length) notFound();
  return (
    <div className="folio interior py-14 md:py-20">
      <div>
        <h1 className="site-title">Blog</h1>
        <p className="text-xl text-foreground/75 max-w-2xl mb-12">I write about what I learn while building software and teaching health.</p>
      </div>
      {posts.length === 0 ? (
        <div>
          <div className="border border-dashed border-gray-300 dark:border-transparent p-8 text-center text-sm text-gray-500">
            No posts yet. In the meantime, take a look at what I&apos;m building.
            <div className="mt-4">
              <Link href="/projects" className="underline underline-offset-4">View projects</Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-x-14">
          {posts.map((p) => {
            const rtl = isRTL(p);
            return (
              <div key={p.slug}>
                <Link href={`/blog/${p.slug}`} dir={rtl ? 'rtl' : 'ltr'} className="group block border-t border-foreground/20 py-8 hover:border-[#ff602b] h-full">
                  {p.cover_image ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={p.cover_image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="mb-4 aspect-[16/9] w-full object-cover border border-foreground/20 grayscale group-hover:grayscale-0 transition"
                    />
                  ) : null}
                  <div className="text-sm text-foreground/65 mb-2">{p.published_at ? new Date(p.published_at).toLocaleDateString(rtl ? 'fa-IR' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : ''} {rtl ? '• فارسی' : ''}</div>
                  <h2 className={`text-2xl font-semibold mb-2 group-hover:underline underline-offset-4 ${rtl ? 'font-lalezar font-normal text-xl leading-relaxed' : ''}`}>{p.title}</h2>
                  <p className={`text-sm text-foreground/70 line-clamp-3 ${rtl ? 'font-lalezar text-[15px] leading-7' : ''}`}>{p.excerpt}</p>
                </Link>
              </div>
            );
          })}
        </div>
      )}
      {(page > 1 || hasNext) && (
        <nav aria-label="Blog pages" className="mt-8 flex items-center justify-center gap-6 text-sm">
          {page > 1 && <Link className="underline" href={page === 2 ? "/blog" : `/blog?page=${page - 1}`}>← Newer posts</Link>}
          <span aria-current="page">Page {page}</span>
          {hasNext && <Link className="underline" href={`/blog?page=${page + 1}`}>Older posts →</Link>}
        </nav>
      )}
    </div>
  );
}
