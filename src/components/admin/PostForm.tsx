'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, Save, Upload, X } from 'lucide-react';
import { MarkdownEditor } from './MarkdownEditor';
import { isRecoverableDraft, type PostFormInitial } from './draft';
import { Notice, PageHeader, btnPrimary, btnSecondary, getCsrf, inputCls } from './ui';
import { uploadAdminImage } from './api';
import { slugify } from '@/lib/utils';

function isSafeCoverUrl(value: string): boolean {
  const v = value.trim();
  if (!v) return false;
  if (v.startsWith('/') && !v.startsWith('//')) return true;
  return v.startsWith('http://') || v.startsWith('https://');
}

function sameDraftValues(a: PostFormInitial, b: PostFormInitial): boolean {
  return (
    a.title === b.title &&
    a.slug === b.slug &&
    a.excerpt === b.excerpt &&
    a.content_md === b.content_md &&
    (a.cover_image || '') === (b.cover_image || '') &&
    (a.status || 'draft') === (b.status || 'draft') &&
    (a.lang || 'en') === (b.lang || 'en')
  );
}

export function PostForm({ initial, mode }: { initial: PostFormInitial; mode: 'new' | 'edit' }) {
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [autoSlug, setAutoSlug] = useState(!initial.slug);
  const [excerpt, setExcerpt] = useState(initial.excerpt);
  const [content, setContent] = useState(initial.content_md);
  const [cover, setCover] = useState(initial.cover_image || '');
  const [status, setStatus] = useState(initial.status || 'draft');
  const [lang, setLang] = useState(initial.lang || 'en');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [uploading, setUploading] = useState<'cover' | 'inline' | null>(null);
  const [pendingUploads, setPendingUploads] = useState(0);
  const [savedAt, setSavedAt] = useState<string>('');
  // undefined while checking storage, null when autosave can resume.
  const [savedDraft, setSavedDraft] = useState<PostFormInitial | null>();
  const router = useRouter();
  const draftKey = `portfolio:draft:${mode}:${initial.id ?? 'new'}`;
  const pendingUploadsRef = useRef(0);
  const latestDraft = useRef<PostFormInitial>({
    title,
    slug,
    excerpt,
    content_md: content,
    cover_image: cover,
    status,
    lang,
  });
  const canSave =
    !saving && !uploading && pendingUploads === 0 && savedDraft === null && !!title.trim();
  const saveLabel = saving
    ? 'Saving...'
    : uploading || pendingUploads > 0
      ? 'Uploading...'
      : status === 'draft'
        ? 'Save draft'
        : mode === 'new'
          ? 'Publish'
          : 'Save changes';

  useEffect(() => {
    latestDraft.current = {
      title,
      slug,
      excerpt,
      content_md: content,
      cover_image: cover,
      status,
      lang,
    };
  }, [title, slug, excerpt, content, cover, status, lang]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return setSavedDraft(null);
      const parsed = JSON.parse(raw) as PostFormInitial | null;
      setSavedDraft(isRecoverableDraft(parsed, initial) ? parsed : null);
    } catch {
      setSavedDraft(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey]);

  useEffect(() => {
    if (savedDraft !== null || saving) return;
    const draft = { title, slug, excerpt, content_md: content, cover_image: cover, status, lang };
    if (!isRecoverableDraft(draft, initial)) {
      setSavedAt('');
      try {
        localStorage.removeItem(draftKey);
      } catch {
        // Storage may be disabled.
      }
      return;
    }
    const id = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(draft));
        setSavedAt(
          new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
        );
      } catch {
        // ignore quota errors
      }
    }, 500);
    return () => clearTimeout(id);
  }, [draftKey, savedDraft, saving, title, slug, excerpt, content, cover, status, lang, initial]);

  const saveFromShortcut = useEffectEvent(save);
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveFromShortcut();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function restoreDraft() {
    if (!savedDraft) return;
    setTitle(savedDraft.title || '');
    setSlug(savedDraft.slug || '');
    setAutoSlug(!savedDraft.slug);
    setExcerpt(savedDraft.excerpt || '');
    setContent(savedDraft.content_md || '');
    setCover(savedDraft.cover_image || '');
    setStatus(savedDraft.status || 'draft');
    setLang(savedDraft.lang || 'en');
    setSavedDraft(null);
  }

  function dismissDraft() {
    setSavedDraft(null);
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }
  }

  function onTitleChange(v: string) {
    setTitle(v);
    if (autoSlug) setSlug(slugify(v));
  }

  function settlePendingUpload() {
    pendingUploadsRef.current = Math.max(0, pendingUploadsRef.current - 1);
    setPendingUploads(pendingUploadsRef.current);
    if (pendingUploadsRef.current === 0) setUploading(null);
  }

  async function uploadFile(file: File, target: 'cover' | 'inline'): Promise<string | undefined> {
    if (uploading || saving) return;
    setUploading(target);
    setErr('');
    pendingUploadsRef.current += 1;
    setPendingUploads(pendingUploadsRef.current);
    const result = await uploadAdminImage(file, 'Upload error.');
    if (!result.ok) {
      setErr(result.error);
      settlePendingUpload();
      return;
    }
    if (target === 'cover') {
      setCover(result.url);
      settlePendingUpload();
    }
    return result.url;
  }

  async function save() {
    if (!canSave) return;
    setErr('');
    setSaving(true);
    const snapshot: PostFormInitial = {
      title,
      slug,
      excerpt,
      content_md: content,
      cover_image: cover,
      status,
      lang,
    };
    latestDraft.current = snapshot;
    try {
      const payload = {
        title: snapshot.title,
        slug: snapshot.slug,
        excerpt: snapshot.excerpt,
        content_md: snapshot.content_md,
        cover_image: snapshot.cover_image || null,
        status: snapshot.status,
        lang: snapshot.lang,
      };
      const url = mode === 'new' ? '/api/admin/posts' : `/api/admin/posts/${initial.id}`;
      const method = mode === 'new' ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrf() },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) throw new Error('Session expired. Please sign in again.');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Save failed (${res.status}).`);
      if (!sameDraftValues(snapshot, latestDraft.current)) {
        setErr('Post saved, but newer edits are still unsaved. Save again to include them.');
        setSaving(false);
        return;
      }
      try {
        localStorage.removeItem(draftKey);
      } catch {
        // ignore
      }
      router.push('/admin/posts');
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Save error.');
      setSaving(false);
    }
  }

  const coverValid = isSafeCoverUrl(cover);

  return (
    <div>
      <PageHeader
        title={mode === 'new' ? 'New post' : 'Edit post'}
        description={
          savedAt
            ? `Autosaved locally at ${savedAt}`
            : 'Drafts remain private until published. Press Ctrl+S to save.'
        }
        actions={
          <>
            <Link href="/admin/posts" className={btnSecondary}>
              <ArrowLeft size={15} aria-hidden="true" />
              Posts
            </Link>
            {mode === 'edit' && initial.id ? (
              <Link href={`/admin/preview/${initial.id}`} className={btnSecondary}>
                <Eye size={15} aria-hidden="true" />
                Preview
              </Link>
            ) : null}
            <button
              type="button"
              onClick={save}
              disabled={!canSave}
              className={btnPrimary}
            >
              <Save size={15} aria-hidden="true" />
              {saveLabel}
            </button>
          </>
        }
      />

      {savedDraft ? (
        <div className="mb-5">
          <Notice tone="warn">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>An unsaved local draft was found for this post.</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={restoreDraft} className={`${btnPrimary} py-1 px-2.5 text-xs`}>
                  Restore draft
                </button>
                <button type="button" onClick={dismissDraft} className={`${btnSecondary} py-1 px-2.5 text-xs`}>
                  Discard
                </button>
              </div>
            </div>
          </Notice>
        </div>
      ) : null}

      {err ? (
        <div className="mb-5">
          <Notice tone="danger" onDismiss={() => setErr('')}>
            {err}
          </Notice>
        </div>
      ) : null}

      <fieldset
        disabled={saving || savedDraft !== null}
        className="grid min-w-0 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start"
      >
        <div className="space-y-5 min-w-0">
          <div>
            <label htmlFor="post-title" className="block text-sm font-medium text-foreground mb-1.5">
              Title
            </label>
            <input
              id="post-title"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              dir={lang === 'fa' ? 'rtl' : 'ltr'}
              placeholder={lang === 'fa' ? 'عنوان نوشته' : 'Post title'}
              className={`${inputCls} text-base font-semibold py-2.5 ${lang === 'fa' ? 'font-lalezar font-normal text-lg' : ''}`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="post-excerpt" className="text-sm font-medium text-foreground">
                Excerpt
              </label>
              <span className="text-xs font-mono tabular-nums text-[var(--admin-faint)]">
                {excerpt.length} / 300
              </span>
            </div>
            <textarea
              id="post-excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              dir={lang === 'fa' ? 'rtl' : 'ltr'}
              placeholder="Short summary for the blog index and link previews (auto-generated if empty)"
              maxLength={300}
              rows={2}
              className={`${inputCls} resize-y ${lang === 'fa' ? 'font-lalezar text-[15px]' : ''}`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-medium text-foreground">Content</span>
              <span className="text-xs text-[var(--admin-muted)]">
                {lang === 'fa' ? 'Persian (RTL, Lalezar)' : 'English (LTR)'}
              </span>
            </div>
            <MarkdownEditor
              value={content}
              onChange={setContent}
              uploading={uploading}
              uploadImage={(file) => uploadFile(file, 'inline')}
              onUploadSettled={settlePendingUpload}
              placeholder={lang === 'fa' ? '# سلام\n\nاینجا بنویسید...' : '# Heading\n\nStart writing...'}
              dir={lang === 'fa' ? 'rtl' : 'ltr'}
            />
          </div>
        </div>

        <aside className="rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-4 space-y-5 lg:sticky lg:top-6">
          <div>
            <label htmlFor="post-status" className="block text-sm font-medium text-foreground mb-1.5">
              Status
            </label>
            <select
              id="post-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`${inputCls} cursor-pointer`}
            >
              <option value="draft">Draft (private)</option>
              <option value="published">Published (public)</option>
            </select>
          </div>

          <div>
            <label htmlFor="post-lang" className="block text-sm font-medium text-foreground mb-1.5">
              Language
            </label>
            <select
              id="post-lang"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className={`${inputCls} cursor-pointer`}
            >
              <option value="en">English (LTR)</option>
              <option value="fa">Persian / فارسی (RTL)</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="post-slug" className="text-sm font-medium text-foreground">
                URL slug
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!autoSlug) setSlug(slugify(title));
                  setAutoSlug(!autoSlug);
                }}
                className="text-xs font-medium text-[var(--admin-muted)] hover:text-foreground underline underline-offset-4 cursor-pointer"
              >
                {autoSlug ? 'Auto from title' : 'Manual'}
              </button>
            </div>
            <input
              id="post-slug"
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setAutoSlug(false);
              }}
              placeholder="my-post-slug"
              className={`${inputCls} font-mono text-[13px]`}
            />
            <p className="mt-1.5 text-xs font-mono text-[var(--admin-faint)] truncate">
              /blog/{slug || '...'}
            </p>
          </div>

          <div className="pt-4 border-t border-[var(--admin-border)]">
            <label htmlFor="post-cover" className="block text-sm font-medium text-foreground mb-1.5">
              Cover image
            </label>
            <div className="space-y-2">
              <input
                id="post-cover"
                value={cover}
                disabled={uploading === 'cover'}
                onChange={(e) => setCover(e.target.value)}
                placeholder="/uploads/... or https://..."
                className={`${inputCls} font-mono text-xs`}
              />
              <div className="flex items-center gap-2">
                <label className={`${btnSecondary} flex-1 text-xs py-1.5 focus-within:outline-2 focus-within:outline-offset-2`}>
                  <Upload size={14} aria-hidden="true" />
                  <span>{uploading === 'cover' ? 'Uploading...' : 'Upload image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    aria-label="Upload cover image"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadFile(f, 'cover');
                      e.target.value = '';
                    }}
                    disabled={!!uploading}
                  />
                </label>
                {cover ? (
                  <button
                    type="button"
                    onClick={() => setCover('')}
                    disabled={uploading === 'cover'}
                    aria-label="Remove cover image"
                    className={`${btnSecondary} px-2.5 py-1.5 text-xs`}
                  >
                    <X size={14} />
                  </button>
                ) : null}
              </div>
            </div>

            {cover ? (
              coverValid ? (
                <div className="mt-3 rounded-[7px] border border-[var(--admin-border)] overflow-hidden bg-background">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cover.trim()} alt="Cover preview" className="w-full aspect-[16/9] object-cover" />
                </div>
              ) : (
                <p className="mt-2 text-xs text-[var(--admin-danger)]">
                  Use a /uploads/... path or an http(s):// URL.
                </p>
              )
            ) : null}
          </div>

          <div className="pt-4 border-t border-[var(--admin-border)] flex flex-col gap-2">
            <button
              type="button"
              onClick={save}
              disabled={!canSave}
              className={`${btnPrimary} w-full`}
            >
              {saveLabel}
            </button>
            <button
              type="button"
              onClick={() => router.push('/admin/posts')}
              className={`${btnSecondary} w-full`}
            >
              Cancel
            </button>
          </div>
        </aside>
      </fieldset>
    </div>
  );
}
