export interface PostFormInitial {
  id?: number;
  title: string;
  slug: string;
  excerpt: string;
  content_md: string;
  cover_image?: string | null;
  status: string;
  lang?: string;
}

export function isRecoverableDraft(draft: PostFormInitial | null, initial: PostFormInitial) {
  if (!draft) return false;
  const { title, slug, excerpt, content_md, cover_image, status, lang } = draft;
  if (!(title || slug || excerpt || content_md || cover_image)) return false;
  return (
    title !== initial.title ||
    slug !== initial.slug ||
    excerpt !== initial.excerpt ||
    content_md !== initial.content_md ||
    (cover_image || '') !== (initial.cover_image || '') ||
    (status || 'draft') !== (initial.status || 'draft') ||
    (lang || 'en') !== (initial.lang || 'en')
  );
}

export function insertUploadedImage(
  current: string,
  original: { value: string; start: number; end: number },
  caret: number | undefined,
  snippet: string,
) {
  if (current === original.value) {
    return current.slice(0, original.start) + snippet + current.slice(original.end);
  }
  // Edits invalidate the old selection. Preview mode also removes the textarea.
  if (caret === undefined) return current ? `${current}\n\n${snippet}` : snippet;
  return current.slice(0, caret) + snippet + current.slice(caret);
}
