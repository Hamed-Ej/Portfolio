import Link from "next/link";
import { RpdfMark } from "./_components/RpdfMark";

export default function RpdfNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start px-5 py-24 sm:px-8 sm:py-32">
      <div className="flex items-center gap-2.5">
        <RpdfMark className="h-8 w-8" />
        <span className="text-xl font-semibold tracking-[-0.02em] text-ink">rPDF</span>
      </div>
      <p className="mt-8 font-mono text-sm text-accent-text">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
        That page isn&rsquo;t here.
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
        The address may be mistyped, or the page may have moved. The rPDF landing page is one
        click away.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/projects/rpdf" className="rpdf-btn rpdf-btn-primary">
          Back to rPDF
        </Link>
        <Link href="/" className="rpdf-btn rpdf-btn-secondary">
          Go to ejbari.me
        </Link>
      </div>
    </main>
  );
}
