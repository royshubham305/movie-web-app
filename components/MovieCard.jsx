import Link from 'next/link';
import Image from 'next/image';
import { IMAGE_BASE_URL } from '@/lib/tmdb';

export default function MovieCard({ movie }) {
  const posterSrc = movie.poster_path?.startsWith('http')
    ? movie.poster_path
    : movie.poster_path
      ? `${IMAGE_BASE_URL}${movie.poster_path}`
      : null;

  const year = movie.release_date?.split('-')?.[0];
  const rating = typeof movie.vote_average === 'number'
    ? movie.vote_average
    : movie.vote_average
      ? Number(movie.vote_average)
      : null;

  return (
    <Link href={`/movie/${movie.id}`} className="block group focus:outline-none">
      <div className="relative overflow-hidden rounded-xl bg-slate-900 border border-slate-800 shadow-lg transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-2xl group-hover:border-slate-700 group-focus-visible:ring-2 group-focus-visible:ring-yellow-500">
        <div className="relative w-full aspect-[2/3] bg-slate-800">
          {posterSrc ? (
            <Image
              src={posterSrc}
              alt={movie.title}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-400">
              No Poster
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          <div className="absolute left-3 right-3 bottom-3 space-y-2">
            <h3 className="font-bold text-white leading-snug line-clamp-2 drop-shadow">
              {movie.title}
            </h3>
            <div className="flex items-center justify-between text-xs text-slate-200/90">
              <span className="inline-flex items-center gap-2">
                {year ? (
                  <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/10">
                    {year}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/10">
                    —
                  </span>
                )}
              </span>
              {Number.isFinite(rating) ? (
                <span className="px-2 py-0.5 rounded-full bg-yellow-500/15 text-yellow-300 border border-yellow-500/25 font-semibold">
                  ★ {rating.toFixed(1)}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/10">
                  ★ —
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
