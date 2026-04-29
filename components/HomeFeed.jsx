'use client';

import { useState } from 'react';
import MovieCard from '@/components/MovieCard';
import TrendingCarousel from '@/components/TrendingCarousel';
import { fetchHomeDataAction } from '@/app/actions/home';

const CATEGORIES = [
  { id: 'all', label: 'World Level' },
  { id: 'bollywood', label: 'Bollywood' },
  { id: 'hollywood', label: 'Hollywood' },
  { id: 'tollywood', label: 'Tollywood' },
];

export default function HomeFeed({ initialTrending, initialPopular, initialTrendingMode = 'custom', featuredMovies = [] }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [trending, setTrending] = useState(initialTrending);
  const [popular, setPopular] = useState(initialPopular);
  const [trendingMode, setTrendingMode] = useState(initialTrendingMode);
  const [loading, setLoading] = useState(false);

  const handleCategoryChange = async (categoryId) => {
    if (categoryId === activeCategory) return;
    
    setActiveCategory(categoryId);
    setLoading(true);
    
    try {
      const { trending: newTrending, popular: newPopular, trendingMode: newTrendingMode } = await fetchHomeDataAction(categoryId);
      setTrending(newTrending);
      setPopular(newPopular);
      setTrendingMode(newTrendingMode);
    } catch (error) {
      console.error('Failed to fetch category data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Merge featured movies into trending only for 'all' category
  // For 'all', we want featured movies at the top, and filter out duplicates from fetched trending
  const getDisplayTrending = () => {
    if (activeCategory === 'all') {
      const featuredIds = new Set(featuredMovies.map(m => m.id));
      const filteredTrending = trending.filter(m => !featuredIds.has(m.id));
      return [...featuredMovies, ...filteredTrending];
    }
    return trending;
  };

  const displayTrending = getDisplayTrending();

  const skeletonItems = Array.from({ length: 10 }, (_, i) => i);

  const SectionHeader = ({ colorClass, title }) => (
    <div className="flex items-end justify-between gap-4 mb-5">
      <h2 className={`text-2xl md:text-3xl font-extrabold tracking-tight border-l-4 ${colorClass} pl-4`}>
        {title}
      </h2>
      {loading && (
        <div className="text-xs text-slate-400 font-semibold tracking-wide">
          Loading…
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-12">
      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-3 justify-center md:justify-start">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategoryChange(cat.id)}
            disabled={loading}
            className={`px-5 py-2 rounded-full font-bold transition-all border ${
              activeCategory === cat.id
                ? 'bg-yellow-500 text-black border-yellow-400 shadow-lg shadow-yellow-500/10'
                : 'bg-slate-900 text-slate-200 border-slate-800 hover:bg-slate-800 hover:border-slate-700'
            } ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Trending Section */}
      <section className="transition-opacity duration-300">
        <SectionHeader
          colorClass="border-yellow-500"
          title={`Trending Now${activeCategory !== 'all' ? ` (${CATEGORIES.find(c => c.id === activeCategory).label})` : ''}`}
        />
        
        {loading ? (
          trendingMode === 'custom' ? (
            <div className="w-full h-[400px] sm:h-[450px] md:h-[550px] lg:h-[600px] rounded-2xl bg-slate-900 animate-pulse border border-slate-800 relative overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 space-y-6">
                    <div className="h-10 md:h-16 w-3/4 bg-slate-800 rounded-lg" />
                    <div className="flex gap-4">
                        <div className="h-6 w-20 bg-slate-800 rounded" />
                        <div className="h-6 w-20 bg-slate-800 rounded" />
                    </div>
                    <div className="h-24 w-full md:w-2/3 bg-slate-800 rounded-lg" />
                    <div className="flex gap-4 pt-4">
                        <div className="h-14 w-40 bg-slate-800 rounded-xl" />
                        <div className="h-14 w-40 bg-slate-800 rounded-xl" />
                    </div>
                </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {skeletonItems.map((i) => (
                <div
                  key={`t-skel-${i}`}
                  className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden"
                >
                  <div className="aspect-[2/3] bg-slate-800 animate-pulse" />
                  <div className="p-3 space-y-2">
                    <div className="h-4 bg-slate-800 rounded animate-pulse" />
                    <div className="h-3 bg-slate-800 rounded w-2/3 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          )
        ) : displayTrending?.length ? (
          trendingMode === 'custom' ? (
            <TrendingCarousel movies={displayTrending.slice(0, 10)} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {displayTrending.slice(0, 10).map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          )
        ) : (
          <div className="text-center py-20 text-slate-400 border border-dashed border-slate-800 rounded-2xl bg-slate-900">
             No movies found for this category.
          </div>
        )}
      </section>

      {/* Popular Section */}
      <section className="transition-opacity duration-300">
        <SectionHeader
          colorClass="border-blue-500"
          title={`Popular Movies${activeCategory !== 'all' ? ` (${CATEGORIES.find(c => c.id === activeCategory).label})` : ''}`}
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {loading
            ? skeletonItems.map((i) => (
                <div
                  key={`p-skel-${i}`}
                  className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden"
                >
                  <div className="aspect-[2/3] bg-slate-800 animate-pulse" />
                  <div className="p-3 space-y-2">
                    <div className="h-4 bg-slate-800 rounded animate-pulse" />
                    <div className="h-3 bg-slate-800 rounded w-2/3 animate-pulse" />
                  </div>
                </div>
              ))
            : popular?.length
              ? popular.slice(0, 10).map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))
              : (
                <div className="col-span-full text-center py-10 text-slate-400 border border-dashed border-slate-800 rounded-xl bg-slate-900">
                  No movies found for this category.
                </div>
              )}
        </div>
      </section>
    </div>
  );
}
