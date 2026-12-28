'use server';

import { getTrendingMovies, getPopularMovies } from '@/lib/tmdb';
import { getCustomTrendingMovies, getCustomPopularMovies } from '@/app/actions/admin';

const LIST_SIZE = 12;

// Admin picks stay first. TMDB fills the rest so sections never look empty
// with only two or three films.
function fillList(custom, apiResults) {
  const seen = new Set();
  const merged = [];
  for (const movie of [...(custom || []), ...(apiResults || [])]) {
    if (!movie || movie.id == null || seen.has(String(movie.id))) continue;
    seen.add(String(movie.id));
    merged.push(movie);
    if (merged.length >= LIST_SIZE) break;
  }
  return merged;
}

export async function fetchHomeDataAction(category) {
  const [customTrending, customPopular, tmdbTrending, tmdbPopular] = await Promise.all([
    getCustomTrendingMovies(category),
    getCustomPopularMovies(category),
    getTrendingMovies(category),
    getPopularMovies(category),
  ]);

  const trending = fillList(customTrending, tmdbTrending?.results);
  const popular = fillList(customPopular, tmdbPopular?.results);

  return {
    trending,
    popular,
    trendingMode: customTrending?.length ? 'custom' : 'api',
  };
}
