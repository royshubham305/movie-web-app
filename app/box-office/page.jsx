import { getBoxOfficeMovies } from '@/app/actions/boxoffice';
import BoxOfficeChart from '@/components/BoxOfficeChart';
import Image from 'next/image';
import Link from 'next/link';
import { normalizeTitle, boxOfficeTotalCrore, formatCroreValue, formatDate } from '@/lib/movie-utils.mjs';

export const metadata = {
  title: 'Box office',
  description: 'Sourced box office collections with clear dates on AB Reviews box office.',
};

export default async function BoxOfficePage() {
  const movies = await getBoxOfficeMovies();
  const sorted = [...movies].sort((a,b)=>new Date(b.release_date||0)-new Date(a.release_date||0));
  const lastUpdated = sorted
    .map((movie) => movie.updated_at || movie.created_at)
    .filter(Boolean)
    .sort()
    .at(-1);

  return (
    <div className="space-y-12">
      <header className="flex flex-col gap-5 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <h1 className="text-4xl leading-[0.98] text-ivory md:text-6xl">Box Tracker</h1>
        <div className="max-w-md text-sm leading-relaxed text-muted md:text-right">
          <p>Latest films first, then older films. Reported collections in crore, with source, date and Estimate label on every film.</p>
          {lastUpdated && <p className="numeric mt-2 text-xs text-white/45">Last updated {formatDate(lastUpdated)}</p>}
        </div>
      </header>

      {sorted.length === 0 ? (
        <div className="border border-white/10 px-6 py-16">
          <p className="text-xl text-ivory">No collections reported yet.</p>
          <p className="mt-2 text-sm text-muted">
            Daily figures will appear here once they are published with a source.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/10">
          {sorted.map((movie, index) => {
            const rows = movie.box_office_data || [];
            const year = movie.release_date ? new Date(movie.release_date).getFullYear() : null;
            const total = boxOfficeTotalCrore(rows);
            const source = movie.box_office_source || rows.find((row) => row.source)?.source || null;
            const label = movie.box_office_label || rows.find((row) => row.label)?.label || null;
            const updated = formatDate(movie.updated_at || movie.created_at);

            return (
              <article key={movie.id} className="grid gap-8 py-10 first:pt-0 lg:grid-cols-[200px_minmax(0,1fr)]">
                <div>
                  <div className="relative aspect-[2/3] w-36 overflow-hidden border border-white/10 bg-raised sm:w-44 lg:w-full">
                    {movie.image_url ? (
                      <Image
                        src={movie.image_url}
                        alt={`${normalizeTitle(movie.title)} poster`}
                        fill
                        sizes="(max-width: 1024px) 176px, 200px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center p-3 text-center font-display text-lg text-white/40">
                        {normalizeTitle(movie.title)}
                      </div>
                    )}
                  </div>

                  <p className="numeric mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-gold/80">
                    Latest order {index + 1}
                  </p>
                  <h2 className="mt-1 text-xl leading-snug text-ivory">
                    {movie.tmdb_id ? (
                      <Link href={`/movie/${movie.tmdb_id}`} className="hover:text-gold">
                        {normalizeTitle(movie.title)}
                      </Link>
                    ) : normalizeTitle(movie.title)}
                  </h2>
                  {year && <p className="numeric mt-2 text-sm text-muted">{year}</p>}
                </div>

                <div className="min-w-0">
                  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-white/40">Running total</p>
                      <p className="numeric mt-1 font-display text-3xl text-gold sm:text-4xl">
                        {formatCroreValue(total)}
                      </p>
                    </div>
                    <p className="numeric text-xs text-white/35">Sum of reported daily figures</p>
                  </div>

                  <BoxOfficeChart data={rows} source={source} label={label} updated={updated} />

                  <p className="mt-4 text-xs leading-relaxed text-white/45">
                    Source: {source || 'Source not recorded'}
                    {label ? ` · ${label}` : ''}
                    {updated ? ` · Updated ${updated}` : ''}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
