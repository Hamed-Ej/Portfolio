'use client';

import { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import {
  Bold,
  Code,
  Heading2,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  Quote,
} from 'lucide-react';
import { Notice, getCsrf } from './ui';

type EditorMode = 'write' | 'split' | 'preview';

export function MarkdownEditor({
  value,
  onChange,
  placeholder = 'Write markdown...',
  dir = 'ltr',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  dir?: 'ltr' | 'rtl';
}) {
  const [mode, setMode] = useState<EditorMode>('write');
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState('');
  const taRef = useRef<HTMLTextAreaElement>(null);

  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const readMinutes = Math.max(1, Math.ceil(words / 200));

  function wrapSelection(before: string, after = '', fallback = '') {
    const el = taRef.current;
    if (!el) {
      onChange(`${value}${before}${fallback}${after}`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || fallback;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  }

  function prefixLine(prefix: string, fallback = '') {
    const el = taRef.current;
    if (!el) {
      onChange(value ? `${value}\n${prefix}${fallback}` : `${prefix}${fallback}`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const next = value.slice(0, lineStart) + prefix + value.slice(lineStart);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + prefix.length;
      el.setSelectionRange(pos, pos);
    });
  }

  async function insertImage(file: File) {
    setUploading(true);
    setUploadErr('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-CSRF-Token': getCsrf() },
        body: fd,
      });
      if (res.status === 401) throw new Error('Session expired. Please sign in again.');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      const alt = file.name.replace(/\.[^.]+$/, '').replace(/[\[\]]/g, '') || 'image';
      const snippet = `![${alt}](${data.url})`;
      const el = taRef.current;
      if (el && mode !== 'preview') {
        const start = el.selectionStart ?? value.length;
        const end = el.selectionEnd ?? value.length;
        onChange(value.slice(0, start) + snippet + value.slice(end));
      } else {
        onChange(value ? `${value}\n\n${snippet}` : snippet);
      }
    } catch (e) {
      setUploadErr(e instanceof Error ? e.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  const toolBtn =
    'inline-flex items-center justify-center size-8 rounded-[5px] text-[var(--admin-muted)] hover:text-foreground hover:bg-[var(--admin-surface-strong)] transition-colors cursor-pointer';

  return (
    <div className="rounded-[10px] border border-[var(--admin-border)] bg-background overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 border-b border-[var(--admin-border)] bg-[var(--admin-surface)]">
        <div
          role="group"
          aria-label="Editor view mode"
          className="inline-flex rounded-[6px] border border-[var(--admin-border)] bg-background p-0.5"
        >
          {(
            [
              { key: 'write', label: 'Write' },
              { key: 'split', label: 'Split' },
              { key: 'preview', label: 'Preview' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={mode === item.key}
              onClick={() => setMode(item.key)}
              className={`rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                item.key === 'split' ? 'hidden xl:inline-flex' : ''
              } ${
                mode === item.key
                  ? 'bg-foreground text-background'
                  : 'text-[var(--admin-muted)] hover:text-foreground'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {mode !== 'preview' ? (
          <div className="flex flex-wrap items-center gap-0.5" role="toolbar" aria-label="Markdown formatting">
            <button
              type="button"
              onClick={() => prefixLine('## ', 'Heading')}
              className={toolBtn}
              title="Heading"
              aria-label="Insert heading"
            >
              <Heading2 size={15} />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('**', '**', 'bold')}
              className={toolBtn}
              title="Bold"
              aria-label="Bold"
            >
              <Bold size={15} />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('*', '*', 'italic')}
              className={toolBtn}
              title="Italic"
              aria-label="Italic"
            >
              <Italic size={15} />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('`', '`', 'code')}
              className={toolBtn}
              title="Inline code"
              aria-label="Inline code"
            >
              <Code size={15} />
            </button>
            <button
              type="button"
              onClick={() => prefixLine('> ', 'Quote')}
              className={toolBtn}
              title="Quote"
              aria-label="Blockquote"
            >
              <Quote size={15} />
            </button>
            <button
              type="button"
              onClick={() => prefixLine('- ', 'List item')}
              className={toolBtn}
              title="Bullet list"
              aria-label="Bullet list"
            >
              <List size={15} />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection('[', '](https://)', 'link text')}
              className={toolBtn}
              title="Link"
              aria-label="Insert link"
            >
              <LinkIcon size={15} />
            </button>
            <label
              className={`${toolBtn} w-auto px-2 gap-1 text-xs font-medium ml-1 border border-[var(--admin-border)] bg-background`}
              title="Upload and insert image"
            >
              <ImagePlus size={14} aria-hidden="true" />
              <span>{uploading ? 'Uploading...' : 'Image'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) insertImage(f);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        ) : null}
      </div>

      {uploadErr ? (
        <div className="p-2.5 border-b border-[var(--admin-border)]">
          <Notice tone="danger" onDismiss={() => setUploadErr('')}>
            {uploadErr}
          </Notice>
        </div>
      ) : null}

      {/* Writing / Preview surface */}
      <div className={mode === 'split' ? 'grid xl:grid-cols-2 divide-y xl:divide-y-0 xl:divide-x divide-[var(--admin-border)]' : ''}>
        {mode !== 'preview' ? (
          <textarea
            ref={taRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            dir={dir}
            lang={dir === 'rtl' ? 'fa' : 'en'}
            className={`w-full min-h-[440px] p-4 bg-background text-foreground outline-none resize-y focus:outline-none ${
              dir === 'rtl'
                ? 'font-lalezar text-right leading-8 text-base'
                : 'font-mono text-sm leading-relaxed text-left'
            }`}
            spellCheck={false}
          />
        ) : null}

        {mode !== 'write' ? (
          <div
            dir={dir}
            lang={dir === 'rtl' ? 'fa' : 'en'}
            className={`p-5 min-h-[440px] max-h-[680px] overflow-y-auto prose max-w-none text-sm bg-[var(--admin-surface)]/40 ${
              dir === 'rtl' ? 'font-lalezar text-right' : ''
            }`}
          >
            {value.trim() ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                {value}
              </ReactMarkdown>
            ) : (
              <p className="text-[var(--admin-faint)]">Nothing to preview yet.</p>
            )}
          </div>
        ) : null}
      </div>

      {/* Footer status */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-t border-[var(--admin-border)] bg-[var(--admin-surface)] text-xs text-[var(--admin-faint)]">
        <span>Markdown supported (GFM tables, code fences, links, images)</span>
        <span className="font-mono tabular-nums">
          {words} {words === 1 ? 'word' : 'words'} / ~{readMinutes} min read
        </span>
      </div>
    </div>
  );
}
