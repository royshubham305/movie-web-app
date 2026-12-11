import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-2xl flex-col justify-center py-16">
      <p className="numeric font-display text-6xl text-gold md:text-8xl">404</p>
      <h1 className="mt-4 text-3xl text-ivory md:text-4xl">This page is not in the frame.</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        The link may be old, or the page may never have existed. Head back to the catalogue and start again.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-gold px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-amber-300"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to the catalogue
        </Link>
        <Link
          href="/news"
          className="inline-flex items-center border border-white/20 px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:border-white/40"
        >
          Read the news
        </Link>
      </div>
    </div>
  );
}
