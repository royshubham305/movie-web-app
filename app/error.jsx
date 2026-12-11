'use client';

import Link from 'next/link';
import { RotateCcw } from 'lucide-react';

export default function Error({ reset }) {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-2xl flex-col justify-center py-16">
      <h1 className="text-3xl text-ivory md:text-4xl">Something interrupted the screening.</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        We could not load this page. Try again, or head back to the catalogue.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 bg-gold px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-amber-300"
        >
          <RotateCcw size={15} aria-hidden="true" />
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center border border-white/20 px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:border-white/40"
        >
          Back to the catalogue
        </Link>
      </div>
    </div>
  );
}
