import { sortSearchResults } from './movie-utils.mjs';

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

async function fetchTMDB(endpoint, params = {}) {
  if (!TMDB_API_KEY) {
    console.error('TMDB_API_KEY is missing');
    return null;
  }
  const queryParams = new URLSearchParams({ api_key: TMDB_API_KEY, ...params });
  try {
    const res = await fetch(`${BASE_URL}${endpoint}?${queryParams}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`TMDB API Error: ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error('Fetch TMDB Error:', error.message);
    return null;
  }
}

function languageParams(category) {
  switch (category) {
    case 'bollywood': return { with_original_language: 'hi', region: 'IN' };
    case 'hollywood': return { with_original_language: 'en' };
    case 'tollywood': return { with_original_language: 'te', region: 'IN' };
    case 'south-indian': return { with_original_language: 'ta|ml|kn|te', region: 'IN' };
    case 'pan-india': return { with_original_language: 'hi|te|ta|ml|kn', region: 'IN' };
    default: return {};
  }
}

// Trending means people are watching and talking now, so sort by popularity
// with a vote quality floor. Recent and near upcoming releases are included.
export const getTrendingMovies = (category = 'all') => {
  const now = new Date();
  const from = new Date(now); from.setMonth(from.getMonth() - 6);
  const until = new Date(now); until.setMonth(until.getMonth() + 3);
  return fetchTMDB('/discover/movie', {
    sort_by: 'popularity.desc',
    'primary_release_date.gte': from.toISOString().split('T')[0],
    'primary_release_date.lte': until.toISOString().split('T')[0],
    'vote_count.gte': category === 'all' ? 25 : 10,
    ...languageParams(category),
  });
};

// Popular means widely watched, so popularity first with a stronger vote
// floor. Release date alone never decides this list.
export const getPopularMovies = (category = 'all') => {
  const todayStr = new Date().toISOString().split('T')[0];
  return fetchTMDB('/discover/movie', {
    sort_by: 'popularity.desc',
    'primary_release_date.lte': todayStr,
    'vote_count.gte': category === 'all' ? 200 : 50,
    ...languageParams(category),
  });
};

export const getMovieDetails = (id) =>
  fetchTMDB(`/movie/${id}`, { append_to_response: 'videos,credits' });

// Search by movie name only. No year is asked or sent, so old, current and
// upcoming films all come back. Two pages are merged and sorted with exact
// title first. Films without a poster are kept.
export const getMovieSearch = async (query) => {
  const name = String(query || '').trim();
  if (!name) return { results: [], total_results: 0, total_pages: 0 };
  const [first, second] = await Promise.all([
    fetchTMDB('/search/movie', { query: name, include_adult: 'false', page: 1 }),
    fetchTMDB('/search/movie', { query: name, include_adult: 'false', page: 2 }),
  ]);
  const merged = [...(first?.results || []), ...(second?.results || [])];
  const results = sortSearchResults(merged, name);
  return {
    results,
    total_results: first?.total_results ?? results.length,
    total_pages: first?.total_pages ?? 1,
  };
};

export const getCategoryMovies = async (category, page = 1) => {
  const today = new Date().toISOString().split('T')[0];
  switch (category) {
    case 'bollywood':
    case 'hollywood':
    case 'tollywood':
    case 'south-indian':
    case 'pan-india':
      return fetchTMDB('/discover/movie', {
        sort_by: 'popularity.desc',
        'primary_release_date.lte': today,
        'vote_count.gte': 30,
        page,
        ...languageParams(category),
      });
    case 'anime':
      return fetchTMDB('/discover/tv', {
        with_genres: '16',
        with_original_language: 'ja',
        sort_by: 'popularity.desc',
        'first_air_date.lte': today,
        'vote_count.gte': 30,
        page,
      });
    case 'ott':
      return fetchTMDB('/discover/tv', {
        sort_by: 'popularity.desc',
        'first_air_date.lte': today,
        with_original_language: 'en|hi',
        'vote_count.gte': 30,
        page,
      });
    default:
      return fetchTMDB('/discover/movie', {
        sort_by: 'popularity.desc',
        'primary_release_date.lte': today,
        'vote_count.gte': 100,
        page,
      });
  }
};

export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
export const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/original';

export const getUpcomingMovies = (page = 1) => fetchTMDB('/movie/upcoming', { region:'IN', page });
export const getNowPlayingMovies = (page = 1) => fetchTMDB('/movie/now_playing', { region:'IN', page });
export const getTopRatedMovies = (page = 1) => fetchTMDB('/movie/top_rated', { page });
export const getDiscoverPage = (page = 1, category = 'all') => fetchTMDB('/discover/movie', { sort_by:'popularity.desc', include_adult:'false', page, ...languageParams(category) });
