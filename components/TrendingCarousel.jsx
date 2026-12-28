'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { BACKDROP_BASE_URL, IMAGE_BASE_URL } from '@/lib/tmdb';
import { normalizeTitle, searchRatingLabel, languageLabel } from '@/lib/movie-utils.mjs';

export default function TrendingCarousel({ movies = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (movies.length <= 1 || isPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [movies.length, isPaused]);

  if (!movies.length) return null;

  const currentMovie = movies[currentIndex];
  const year = currentMovie.release_date?.split('-')[0];
  const ratingLabel = searchRatingLabel(currentMovie);

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % movies.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + movies.length) % movies.length);

  const getImageUrl = (path, baseUrl) => {
    if (!path) return null;
    if (path.startsWith('http') || path.startsWith('/_next')) return path;
    return `${baseUrl}${path}`;
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Trending films"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="group relative h-[440px] w-full overflow-hidden border border-white/10 bg-raised sm:h-[500px] md:h-[560px] lg:h-[620px]"
    >
      <div key={currentMovie.id} className="absolute inset-0 animate-fadeIn">
        {currentMovie.backdrop_path || currentMovie.poster_path ? (
          <Image
            src={getImageUrl(
              currentMovie.backdrop_path || currentMovie.poster_path,
              currentMovie.backdrop_path ? BACKDROP_BASE_URL : IMAGE_BASE_URL
            )}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-80"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/55 to-transparent md:via-ink/20" />
      </div>

      <div className="absolute inset-0 flex flex-col justify-end p-5 pb-16 sm:p-8 sm:pb-12 md:p-12">
        <div className="max-w-3xl animate-slideUp">
          <h2 className="mb-4 text-4xl leading-[0.98] text-ivory sm:text-5xl md:text-6xl lg:text-7xl">
            {normalizeTitle(currentMovie.title)}
          </h2>

          <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ivory/70">
            {ratingLabel && (
              <span className="numeric inline-flex items-center gap-1.5 font-semibold text-gold">
                <Star size={14} aria-hidden="true" className="fill-gold" />
                {ratingLabel}
              </span>
            )}
            {year && <span className="numeric">{year}</span>}
            {currentMovie.original_language && (
              <span className="tracking-wider text-ivory/50">
                {languageLabel(currentMovie.original_language)}
              </span>
            )}
          </div>

          {currentMovie.overview && (
            <p className="mb-7 hidden max-w-xl text-base leading-relaxed text-ivory/70 sm:line-clamp-3">
              {currentMovie.overview}
            </p>
          )}

          <Link
            href={`/movie/${currentMovie.id}`}
            className="inline-flex items-center gap-2 bg-gold px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-amber-300"
          >
            View film
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="absolute bottom-5 right-5 flex items-center gap-4 sm:bottom-8 sm:right-8">
        <span className="numeric text-xs text-ivory/50">
          {String(currentIndex + 1).padStart(2, '0')} / {String(movies.length).padStart(2, '0')}
        </span>
        <div className="flex items-center gap-1" role="group" aria-label="Choose slide">
          {movies.map((movie, index) => (
            <button
              key={movie.id}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`Show ${movie.title}`}
              aria-current={index === currentIndex ? 'true' : undefined}
              className="grid h-7 w-5 place-items-center"
            >
              <span
                className={`block h-px transition-all duration-300 ${
                  index === currentIndex ? 'w-5 bg-gold' : 'w-2.5 bg-white/30 hover:bg-white/60'
                }`}
              />
            </button>
          ))}
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous film"
            className="grid h-9 w-9 place-items-center border border-white/15 bg-ink/40 text-ivory backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next film"
            className="grid h-9 w-9 place-items-center border border-white/15 bg-ink/40 text-ivory backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
