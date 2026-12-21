'use client';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-24">
      <h1 className="text-4xl font-black tracking-tighter mb-4">This page couldn&apos;t load</h1>
      <p className="text-gray-500 mb-2 border-l-2 border-foreground pl-6">Please try again in a moment.</p>
      <button onClick={reset} className="mt-6 border border-foreground px-4 py-2 text-xs tracking-widest uppercase hover:bg-foreground hover:text-background transition-colors">
        Try again
      </button>
    </div>
  );
}
