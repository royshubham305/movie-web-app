import { getBoxOfficeMovies } from '@/app/actions/boxoffice';
import BoxOfficeChart from '@/components/BoxOfficeChart';
import Image from 'next/image';
import { Star } from 'lucide-react';

export const metadata = {
  title: 'Box office',
  description: 'Daily box office collections for the latest releases.',
};

function calculateTotal(data) {
  let sum = 0;
  let unit = '';

  data.forEach((entry) => {
    const value = parseFloat(entry.amount?.toString().replace(/[^0-9.]/g, '') || 0);
    sum += value;

    const label = entry.amount?.toString() || '';
    if (!unit && label.includes('Cr')) unit = ' Cr';
    if (!unit && label.includes('Lakh')) unit = ' Lakh';
  });

  return `${sum.toLocaleString('en-IN', { maximumFractionDigits: 2 })}${unit}`;
}

export default async function BoxOfficePage() {
  const movies = await getBoxOfficeMovies();

  return (
    <div className="space-y-12">
      <header className="flex flex-col gap-5 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <h1 className="text-4xl leading-[0.98] text-ivory md:text-6xl">Box office</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted md:text-right">
          Daily reported collections for the latest releases, tracked as the numbers come in.
        </p>
      </header>

      {movies.length === 0 ? (
        <div className="border border-white/10 px-6 py-16">
          <p className="text-xl text-ivory">No collections reported yet.</p>
          <p className="mt-2 text-sm text-muted">
            Daily figures will appear here once they are published.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/10">
          {movies.map((movie) => {
            const rows = movie.box_office_data || [];
            const year = movie.release_date ? new Date(movie.release_date).getFullYear() : null;

            return (
              <article key={movie.id} className="grid gap-8 py-10 first:pt-0 lg:grid-cols-[200px_minmax(0,1fr)]">
                <div>
                  <div className="relative aspect-[2/3] w-36 overflow-hidden border border-white/10 bg-raised sm:w-44 lg:w-full">
                    {movie.image_url ? (
                      <Image
                        src={movie.image_url}
                        alt={`${movie.title} poster`}
                        fill
                        sizes="(max-width: 1024px) 176px, 200px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center p-3 text-center font-display text-lg text-white/40">
                        {movie.title}
                      </div>
                    )}
                  </div>

                  <h2 className="mt-4 text-xl leading-snug text-ivory">{movie.title}</h2>
                  <div className="numeric mt-2 flex items-center gap-3 text-sm text-muted">
                    {year && <span>{year}</span>}
                    {movie.rating && (
                      <span className="inline-flex items-center gap-1 font-semibold text-gold">
                        <Star size={12} aria-hidden="true" className="fill-gold" />
                        {movie.rating}
                      </span>
                    )}
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-white/40">Running total</p>
                      <p className="numeric mt-1 font-display text-3xl text-gold sm:text-4xl">
                        {calculateTotal(rows)}
                      </p>
                    </div>
                    <p className="numeric text-xs text-white/35">Sum of reported daily figures</p>
                  </div>

                  <BoxOfficeChart data={rows} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
