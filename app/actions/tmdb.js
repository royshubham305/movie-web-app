'use server';

import { getTrendingMovies, getPopularMovies, getMovieDetails, getMovieSearch } from '@/lib/tmdb';

export async function fetchTrendingMoviesAction(category = 'all') {
  return await getTrendingMovies(category);
}

export async function fetchPopularMoviesAction(category = 'all') {
  return await getPopularMovies(category);
}

export async function fetchMovieDetailsAction(id) {
  return await getMovieDetails(id);
}

export async function searchMoviesAction(query) {
  return await getMovieSearch(query);
}
