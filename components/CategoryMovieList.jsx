'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import MovieCard from '@/components/MovieCard';
import { fetchCategoryMoviesAction } from '@/app/actions/category';

export default function CategoryMovieList({ initialMovies, initialTotalPages = 1, slug }) {
  const [movies, setMovies] = useState(initialMovies);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const hasMore = page < totalPages;

  const loadMore = async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    setError('');

    try {
      const nextPage = page + 1;
      const data = await fetchCategoryMoviesAction(slug, nextPage);

      if (!data?.results) {
        throw new Error('No results returned');
      }

      setMovies((current) => {
        const seen = new Set(current.map((movie) => movie.id));
        return [...current, ...data.results.filter((movie) => !seen.has(movie.id))];
      });
      setPage(nextPage);
      setTotalPages(data.total_pages || totalPages);
    } catch (fetchError) {
      console.error('Failed to load more titles:', fetchError);
      setError('Could not load more titles. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!movies.length) {
    return (
      <p className="border border-white/10 px-6 py-16 text-center text-sm text-muted">
        No titles found in this category yet.
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {movies.map((movie) => (
          <MovieCard key={`${movie.id}-${movie.media_type || ''}`} movie={movie} />
        ))}

        {loading && hasMore && Array.from({ length: 5 }, (_, index) => (
          <div key={`skeleton-${index}`} aria-hidden="true">
            <div className="aspect-[2/3] w-full animate-pulse border border-white/10 bg-raised" />
            <div className="mt-3 h-4 w-4/5 animate-pulse bg-white/[0.07]" />
            <div className="mt-2 h-3 w-1/3 animate-pulse bg-white/[0.05]" />
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-8 border border-red-400/25 bg-red-950/20 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <div className="mt-12 flex flex-col items-center gap-4">
        {hasMore ? (
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="inline-flex min-w-44 items-center justify-center gap-2 border border-gold/60 px-8 py-3 text-sm font-bold text-gold transition-colors hover:border-gold hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={16} aria-hidden="true" className="animate-spin" />
                Loading…
              </>
            ) : (
              'Load more films'
            )}
          </button>
        ) : (
          <p className="numeric text-xs text-white/35">
            End of the list · {movies.length} titles
          </p>
        )}
      </div>
    </>
  );
}
