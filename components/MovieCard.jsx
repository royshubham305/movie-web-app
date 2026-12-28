import Link from 'next/link';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { IMAGE_BASE_URL } from '@/lib/tmdb';
import { normalizeTitle, ratingDisplay, releaseYear, languageLabel } from '@/lib/movie-utils.mjs';

export default function MovieCard({ movie, showMeta = false }) {
  const posterSrc = movie.poster_path?.startsWith('http')
    ? movie.poster_path
    : movie.poster_path
      ? `${IMAGE_BASE_URL}${movie.poster_path}`
      : null;

  const title = normalizeTitle(movie.title || movie.name);
  const year = releaseYear(movie);
  const ratingInfo = ratingDisplay(movie);

  return (
    <Link
      href={`/movie/${movie.id}`}
      className="group block rounded-sm outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden border border-white/10 bg-raised transition-colors duration-300 group-hover:border-gold/40">
        {posterSrc ? (
          <Image
            src={posterSrc}
            alt={title ? `${title} poster` : 'Film poster'}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center p-4 text-center">
            <span className="font-display text-2xl leading-tight text-white/35">{title || 'Untitled'}</span>
          </div>
        )}

        {ratingInfo && (
          <span className="numeric absolute right-2 top-2 inline-flex items-center gap-1 bg-ink/80 px-2 py-1 text-[11px] font-semibold text-gold backdrop-blur-sm">
            <Star size={11} aria-hidden="true" className="fill-gold" />
            {ratingInfo.rating.toFixed(1)}
            {ratingInfo.votes ? <span className="text-white/50">({ratingInfo.votes.toLocaleString('en-IN')})</span> : null}
          </span>
        )}
      </div>

      <div className="pt-3">
        <h3 className="line-clamp-2 text-[0.95rem] font-semibold leading-snug text-ivory transition-colors group-hover:text-gold">
          {title || 'Untitled'}
        </h3>
        <p className="numeric mt-1 text-xs text-white/45">
          {year || 'Year not available'}
          {showMeta && movie.original_language ? ` · ${languageLabel(movie.original_language)}` : ''}
          {showMeta && movie.id ? ` · TMDB ${movie.id}` : ''}
        </p>
      </div>
    </Link>
  );
}
