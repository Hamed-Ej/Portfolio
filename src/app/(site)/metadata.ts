import type { Metadata, ResolvingMetadata } from "next";

type PageMetadata = {
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
};

export async function pageMetadata(
  parent: ResolvingMetadata,
  { path, title, description, type = "website" }: PageMetadata,
): Promise<Metadata> {
  const { openGraph, twitter } = await parent;
  const social = { title, description, images: openGraph?.images };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...social,
      type,
      url: path,
      siteName: openGraph?.siteName,
      locale: openGraph?.locale,
    },
    twitter: { ...social, card: "summary_large_image", creator: twitter?.creator },
  };
}
