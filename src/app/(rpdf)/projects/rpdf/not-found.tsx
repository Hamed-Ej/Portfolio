import Link from "next/link";
import { RpdfMark, Wordmark } from "./_components/Brand";
import { Button } from "./_components/ui/button";

export default function RpdfNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start px-5 py-24 sm:px-8 sm:py-32">
      <div className="flex items-center gap-2.5">
        <RpdfMark className="size-9" />
        <Wordmark />
      </div>
      <p className="mt-10 font-mono text-sm text-brand">404</p>
      <h1 className="rp-display mt-2 text-4xl leading-tight text-foreground sm:text-5xl">
        That page isn&rsquo;t here.
      </h1>
      <p className="rp-prose mt-4 max-w-md text-base text-muted-foreground">
        The address may be mistyped, or the page may have moved. The rPDF landing page is one
        click away.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/projects/rpdf">Back to rPDF</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/">Go to ejbari.me</Link>
        </Button>
      </div>
    </main>
  );
}
