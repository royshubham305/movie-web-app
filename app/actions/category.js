'use server';

import { getCategoryMovies } from '@/lib/tmdb';

export async function fetchCategoryMoviesAction(slug, page) {
  return await getCategoryMovies(slug, page);
}
