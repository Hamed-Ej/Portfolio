'use client';

import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { insertUploadedImage } from './draft';
import {
  Bold,
  Code,
  Heading2,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  Quote,
  type LucideIcon,
} from 'lucide-react';

type EditorMode = 'write' | 'split' | 'preview';

type FormatAction =
  | { kind: 'prefix'; prefix: string; fallback: string }
  | { kind: 'wrap'; before: string; after: string; fallback: string };

const FORMAT_CONTROLS: readonly {
  title: string;
  ariaLabel: string;
  icon: LucideIcon;
  action: FormatAction;
}[] = [
  {
    title: 'Heading',
    ariaLabel: 'Insert heading',
    icon: Heading2,
    action: { kind: 'prefix', prefix: '## ', fallback: 'Heading' },
  },
  {
    title: 'Bold',
    ariaLabel: 'Bold',
    icon: Bold,
    action: { kind: 'wrap', before: '**', after: '**', fallback: 'bold' },
  },
  {
    title: 'Italic',
    ariaLabel: 'Italic',
    icon: Italic,
    action: { kind: 'wrap', before: '*', after: '*', fallback: 'italic' },
  },
  {
    title: 'Inline code',
    ariaLabel: 'Inline code',
    icon: Code,
    action: { kind: 'wrap', before: '`', after: '`', fallback: 'code' },
  },
  {
    title: 'Quote',
    ariaLabel: 'Blockquote',
    icon: Quote,
    action: { kind: 'prefix', prefix: '> ', fallback: 'Quote' },
  },
  {
    title: 'Bullet list',
    ariaLabel: 'Bullet list',
    icon: List,
    action: { kind: 'prefix', prefix: '- ', fallback: 'List item' },
  },
  {
    title: 'Link',
    ariaLabel: 'Insert link',
    icon: LinkIcon,
    action: { kind: 'wrap', before: '[', after: '](https://)', fallback: 'link text' },
  },
];

export function MarkdownEditor({
  value,
  onChange,
  uploading,
  uploadImage,
  onUploadSettled,
  placeholder = 'Write markdown...',
  dir = 'ltr',
}: {
  value: string;
  onChange: Dispatch<SetStateAction<string>>;
  uploading: 'cover' | 'inline' | null;
  uploadImage: (file: File) => Promise<string | undefined>;
  onUploadSettled?: () => void;
  placeholder?: string;
  dir?: 'ltr' | 'rtl';
}) {
  const [mode, setMode] = useState<EditorMode>('write');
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
    const start = taRef.current?.selectionStart ?? value.length;
    const end = taRef.current?.selectionEnd ?? value.length;
    const url = await uploadImage(file);
    if (!url) return;
    try {
      const alt = file.name.replace(/\.[^.]+$/, '').replace(/[\[\]]/g, '') || 'image';
      const snippet = `![${alt}](${url})`;
      const caret = taRef.current?.selectionEnd;
      onChange((current) => insertUploadedImage(current, { value, start, end }, caret, snippet));
    } finally {
      onUploadSettled?.();
    }
  }

  const toolBtn =
    'inline-flex items-center justify-center size-8 rounded-[5px] text-[var(--admin-muted)] hover:text-foreground hover:bg-[var(--admin-surface-strong)] transition-colors cursor-pointer';

  return (
    <div className="rounded-[10px] border border-[var(--admin-border)] bg-background overflow-hidden">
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
            {FORMAT_CONTROLS.map((control) => {
              const Icon = control.icon;
              return (
                <button
                  key={control.title}
                  type="button"
                  onClick={() =>
                    control.action.kind === 'prefix'
                      ? prefixLine(control.action.prefix, control.action.fallback)
                      : wrapSelection(control.action.before, control.action.after, control.action.fallback)
                  }
                  className={toolBtn}
                  title={control.title}
                  aria-label={control.ariaLabel}
                >
                  <Icon size={15} />
                </button>
              );
            })}
            <label
              className={`${toolBtn} w-auto px-2 gap-1 text-xs font-medium ml-1 border border-[var(--admin-border)] bg-background focus-within:outline-2 focus-within:outline-offset-2`}
              title="Upload and insert image"
            >
              <ImagePlus size={14} aria-hidden="true" />
              <span>{uploading === 'inline' ? 'Uploading...' : 'Image'}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                aria-label="Upload and insert image"
                disabled={!!uploading}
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

      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-t border-[var(--admin-border)] bg-[var(--admin-surface)] text-xs text-[var(--admin-faint)]">
        <span>Markdown supported (GFM tables, code fences, links, images)</span>
        <span className="font-mono tabular-nums">
          {words} {words === 1 ? 'word' : 'words'} / ~{readMinutes} min read
        </span>
      </div>
    </div>
  );
}
