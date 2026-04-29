'use server';

import { getTrendingMovies, getPopularMovies } from '@/lib/tmdb';
import { getCustomTrendingMovies, getCustomPopularMovies } from '@/app/actions/admin';

export async function fetchHomeDataAction(category) {
  // --- Trending Section ---
  // Default to custom, fallback to API if empty
  let trendingMovies = await getCustomTrendingMovies(category);
  let trendingMode = 'custom';

  if (!trendingMovies || trendingMovies.length === 0) {
    const tmdbTrending = await getTrendingMovies(category);
    trendingMovies = tmdbTrending?.results || [];
    trendingMode = 'api';
  }

  // --- Popular Section ---
  // Default to custom, fallback to API if empty
  let popularMovies = await getCustomPopularMovies(category);
  
  if (!popularMovies || popularMovies.length === 0) {
    const tmdbPopular = await getPopularMovies(category);
    popularMovies = tmdbPopular?.results || [];
  }

  return {
    trending: trendingMovies,
    popular: popularMovies,
    trendingMode
  };
}
