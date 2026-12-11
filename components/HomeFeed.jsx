'use client';

import { useState } from 'react';
import MovieCard from '@/components/MovieCard';
import TrendingCarousel from '@/components/TrendingCarousel';
import { fetchHomeDataAction } from '@/app/actions/home';

const CATEGORIES = [
  { id: 'all', label: 'All cinema' },
  { id: 'bollywood', label: 'Bollywood' },
  { id: 'hollywood', label: 'Hollywood' },
  { id: 'tollywood', label: 'Tollywood' },
];

const SKELETON_ITEMS = Array.from({ length: 10 }, (_, index) => index);

function CardSkeleton({ prefix, index }) {
  return (
    <div key={`${prefix}-${index}`} aria-hidden="true">
      <div className="aspect-[2/3] w-full animate-pulse border border-white/10 bg-raised" />
      <div className="mt-3 h-4 w-4/5 animate-pulse bg-white/[0.07]" />
      <div className="mt-2 h-3 w-1/3 animate-pulse bg-white/[0.05]" />
    </div>
  );
}

export default function HomeFeed({ initialTrending, initialPopular, initialTrendingMode = 'custom', featuredMovies = [] }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [trending, setTrending] = useState(initialTrending);
  const [popular, setPopular] = useState(initialPopular);
  const [trendingMode, setTrendingMode] = useState(initialTrendingMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const activeLabel = CATEGORIES.find((category) => category.id === activeCategory)?.label;

  const handleCategoryChange = async (categoryId) => {
    if (categoryId === activeCategory || loading) return;

    setActiveCategory(categoryId);
    setLoading(true);
    setError('');

    try {
      const { trending: newTrending, popular: newPopular, trendingMode: newTrendingMode } =
        await fetchHomeDataAction(categoryId);
      setTrending(newTrending);
      setPopular(newPopular);
      setTrendingMode(newTrendingMode);
    } catch (fetchError) {
      console.error('Failed to fetch category data:', fetchError);
      setError('We could not load this selection. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getDisplayTrending = () => {
    if (activeCategory === 'all') {
      const featuredIds = new Set(featuredMovies.map((movie) => movie.id));
      const filteredTrending = trending.filter((movie) => !featuredIds.has(movie.id));
      return [...featuredMovies, ...filteredTrending];
    }
    return trending;
  };

  const displayTrending = getDisplayTrending();
  const sectionTitle = activeCategory === 'all' ? '' : ` in ${activeLabel}`;

  return (
    <div className="space-y-12 md:space-y-16">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h1 className="max-w-3xl text-4xl leading-[0.98] text-ivory sm:text-5xl md:text-6xl">
          Stories worth staying up for.
        </h1>
        <p className="max-w-sm text-sm leading-relaxed text-muted md:text-right">
          What to watch tonight, what everyone is talking about, and the stories behind the screen.
        </p>
      </section>

      <div
        className="-mt-4 flex gap-6 overflow-x-auto border-b border-white/10 [scrollbar-width:none] md:-mt-6 [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label="Filter by film industry"
      >
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => handleCategoryChange(category.id)}
            disabled={loading}
            aria-pressed={activeCategory === category.id}
            className={`-mb-px shrink-0 border-b-2 pb-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${
              activeCategory === category.id
                ? 'border-gold text-ivory'
                : 'border-transparent text-white/45 hover:border-white/25 hover:text-ivory'
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="border border-red-400/25 bg-red-950/20 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <section aria-labelledby="trending-heading">
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-3">
          <h2 id="trending-heading" className="text-2xl text-ivory md:text-3xl">
            Trending now{sectionTitle}
          </h2>
          <span className="numeric text-xs text-white/40">
            {loading ? 'Updating…' : displayTrending?.length ? `${displayTrending.length} films` : ''}
          </span>
        </div>

        {loading ? (
          trendingMode === 'custom' ? (
            <div className="h-[440px] w-full animate-pulse border border-white/10 bg-raised sm:h-[500px] md:h-[560px] lg:h-[620px]" aria-hidden="true" />
          ) : (
            <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {SKELETON_ITEMS.map((index) => (
                <CardSkeleton key={index} prefix="trending" index={index} />
              ))}
            </div>
          )
        ) : displayTrending?.length ? (
          trendingMode === 'custom' ? (
            <TrendingCarousel movies={displayTrending.slice(0, 10)} />
          ) : (
            <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {displayTrending.slice(0, 10).map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          )
        ) : (
          <p className="border border-white/10 px-6 py-16 text-center text-sm text-muted">
            Nothing is trending in this selection yet. Try another industry.
          </p>
        )}
      </section>

      <section aria-labelledby="popular-heading">
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-3">
          <h2 id="popular-heading" className="text-2xl text-ivory md:text-3xl">
            Popular films{sectionTitle}
          </h2>
          <span className="numeric text-xs text-white/40">
            {loading ? 'Updating…' : popular?.length ? `${Math.min(popular.length, 10)} films` : ''}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {loading
            ? SKELETON_ITEMS.map((index) => (
                <CardSkeleton key={index} prefix="popular" index={index} />
              ))
            : popular?.length
              ? popular.slice(0, 10).map((movie) => <MovieCard key={movie.id} movie={movie} />)
              : (
                <p className="col-span-full border border-white/10 px-6 py-16 text-center text-sm text-muted">
                  No films found in this selection. Try another industry.
                </p>
              )}
        </div>
      </section>
    </div>
  );
}
