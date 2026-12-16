'use client';

import { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { getCsrf } from './ui';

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
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState('');
  const taRef = useRef<HTMLTextAreaElement>(null);

  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const readMinutes = Math.max(1, Math.ceil(words / 200));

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
      if (res.status === 401) throw new Error('Session expired — sign in again');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      const alt = file.name.replace(/\.[^.]+$/, '').replace(/[\[\]]/g, '') || 'image';
      const snippet = `![${alt}](${data.url})`;
      const el = taRef.current;
      if (el && tab === 'write') {
        const start = el.selectionStart ?? value.length;
        const end = el.selectionEnd ?? value.length;
        const next = value.slice(0, start) + snippet + value.slice(end);
        onChange(next);
      } else {
        onChange(value ? `${value}\n\n${snippet}` : snippet);
      }
    } catch (e: any) {
      setUploadErr(e.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="border border-gray-200">
      <div className="flex flex-wrap items-center border-b border-gray-200 text-xs tracking-widest uppercase">
        <button
          type="button"
          onClick={() => setTab('write')}
          className={`px-4 py-2 ${tab === 'write' ? 'bg-foreground text-background' : 'text-gray-500 hover:text-foreground'}`}
        >
          Write
        </button>
        <button
          type="button"
          onClick={() => setTab('preview')}
          className={`px-4 py-2 ${tab === 'preview' ? 'bg-foreground text-background' : 'text-gray-500 hover:text-foreground'}`}
        >
          Preview
        </button>
        <label className="px-4 py-2 text-gray-500 hover:text-foreground cursor-pointer border-l border-gray-200">
          {uploading ? 'Uploading…' : '+ Image'}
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
        <span className="ml-auto px-4 py-2 text-gray-400 hidden sm:block tabular-nums">
          {words} words · ~{readMinutes} min read
        </span>
      </div>
      {uploadErr ? (
        <div className="px-4 py-2 text-xs text-red-600 dark:text-red-400 border-b border-gray-200">
          {uploadErr}
        </div>
      ) : null}
      {tab === 'write' ? (
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          dir={dir}
          lang={dir === 'rtl' ? 'fa' : 'en'}
          className={`w-full min-h-[420px] p-4 text-sm bg-background text-foreground outline-none resize-y ${dir === 'rtl' ? 'font-lalezar text-right leading-8 text-[15px]' : 'font-mono text-left'}`}
          spellCheck={false}
        />
      ) : (
        <div dir={dir} className={`p-6 min-h-[420px] prose max-w-none text-sm ${dir === 'rtl' ? 'font-lalezar text-right' : ''}`}>
          {value.trim() ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
              {value}
            </ReactMarkdown>
          ) : (
            <span className="text-gray-400">Nothing to preview.</span>
          )}
        </div>
      )}
      <div className="border-t border-gray-200 px-4 py-2 text-[11px] tracking-widest uppercase text-gray-400 flex justify-between gap-4 flex-wrap">
        <span>H1-H3, **bold**, *italic*, `code`, ```fence```, - list, &gt; quote, [link](url), ![img](url)</span>
        <span className="sm:hidden tabular-nums">{words} words · ~{readMinutes} min</span>
      </div>
    </div>
  );
}
