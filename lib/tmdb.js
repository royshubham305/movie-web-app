const TMDB_API_KEY = process.env.TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

async function fetchTMDB(endpoint, params = {}) {
  if (!TMDB_API_KEY) {
    console.error('TMDB_API_KEY is missing');
    return null;
  }

  const queryParams = new URLSearchParams({
    api_key: TMDB_API_KEY,
    ...params,
  });

  try {
    const res = await fetch(`${BASE_URL}${endpoint}?${queryParams}`, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`TMDB API Error: ${res.statusText}`);
    }
    return await res.json();
  } catch (error) {
    console.error('Fetch TMDB Error:', error);
    return null;
  }
}

export const getTrendingMovies = (category = 'all') => {
  const today = new Date();
  const threeMonthsAgo = new Date(today.setMonth(today.getMonth() - 3)).toISOString().split('T')[0];
  const todayStr = new Date().toISOString().split('T')[0];

  const commonParams = {
    sort_by: 'primary_release_date.desc',
    'primary_release_date.gte': threeMonthsAgo,
    'primary_release_date.lte': todayStr
  };

  switch (category) {
    case 'bollywood':
      return fetchTMDB('/discover/movie', {
        with_original_language: 'hi',
        region: 'IN',
        ...commonParams
      });
    case 'hollywood':
      return fetchTMDB('/discover/movie', {
        with_original_language: 'en',
        ...commonParams
      });
    case 'tollywood':
      return fetchTMDB('/discover/movie', {
        with_original_language: 'te',
        region: 'IN',
        ...commonParams
      });
    default:
      return fetchTMDB('/discover/movie', {
        ...commonParams,
        'vote_count.gte': 50 // Filter to ensure some level of popularity for world view
      });
  }
};

export const getPopularMovies = (category = 'all') => {
  const todayStr = new Date().toISOString().split('T')[0];
  
  const commonParams = {
    sort_by: 'primary_release_date.desc',
    'primary_release_date.lte': todayStr,
    'vote_count.gte': 20 
  };

  switch (category) {
    case 'bollywood':
      return fetchTMDB('/discover/movie', {
        with_original_language: 'hi',
        region: 'IN',
        ...commonParams
      });
    case 'hollywood':
      return fetchTMDB('/discover/movie', {
        with_original_language: 'en',
        ...commonParams
      });
    case 'tollywood':
      return fetchTMDB('/discover/movie', {
        with_original_language: 'te',
        region: 'IN',
        ...commonParams
      });
    default:
      return fetchTMDB('/discover/movie', {
        ...commonParams,
        'vote_count.gte': 100 // Higher threshold for global popular
      });
  }
};
export const getUpcomingMovies = () => fetchTMDB('/movie/upcoming');
export const getMovieDetails = (id) => fetchTMDB(`/movie/${id}`, { append_to_response: 'videos,credits' });
export const getMovieSearch = (query) => fetchTMDB('/search/movie', { query });

export const getCategoryMovies = async (category, page = 1) => {
  const today = new Date().toISOString().split('T')[0];
  
  switch (category) {
    case 'bollywood':
      return fetchTMDB('/discover/movie', { 
        with_original_language: 'hi',
        sort_by: 'primary_release_date.desc',
        'primary_release_date.lte': today,
        region: 'IN',
        page
      });
    case 'hollywood':
      return fetchTMDB('/discover/movie', { 
        with_original_language: 'en',
        sort_by: 'primary_release_date.desc',
        'primary_release_date.lte': today,
        page
      });
    case 'tollywood':
      return fetchTMDB('/discover/movie', { 
        with_original_language: 'te',
        sort_by: 'primary_release_date.desc',
        'primary_release_date.lte': today,
        region: 'IN',
        page
      });
    case 'anime':
      return fetchTMDB('/discover/tv', { 
        with_genres: '16',
        with_original_language: 'ja',
        sort_by: 'first_air_date.desc',
        'first_air_date.lte': today,
        page
      });
    case 'ott':
      return fetchTMDB('/discover/tv', { 
        sort_by: 'first_air_date.desc',
        'first_air_date.lte': today,
        with_original_language: 'en|hi',
        page
      });
    default:
      return fetchTMDB('/discover/movie', { 
        sort_by: 'primary_release_date.desc',
        'primary_release_date.lte': today,
        'vote_count.gte': 50,
        page
      });
  }
};

export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
export const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/original';
