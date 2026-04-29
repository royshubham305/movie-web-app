'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { IMAGE_BASE_URL } from '@/lib/tmdb';
import { fetchCategoryMoviesAction } from '@/app/actions/category';

export default function CategoryMovieList({ initialMovies, slug }) {
  const [movies, setMovies] = useState(initialMovies);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const loadMore = async () => {
    setLoading(true);
    const nextPage = page + 1;
    const data = await fetchCategoryMoviesAction(slug, nextPage);
    
    if (data?.results) {
      setMovies([...movies, ...data.results]);
      setPage(nextPage);
    }
    setLoading(false);
  };

  return (
    <>
      {movies.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {movies.map((item, index) => (
            item.poster_path ? (
              <Link 
                href={`/movie/${item.id}`} 
                key={`${item.id}-${index}`}
                className="block group"
              >
                <div className="relative aspect-[2/3] w-full rounded-lg overflow-hidden border border-slate-700 hover:border-yellow-500 transition-all duration-300">
                  <Image 
                    src={item.poster_path?.startsWith('http') ? item.poster_path : `${IMAGE_BASE_URL}${item.poster_path}`}
                    alt={item.title || item.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 right-2 bg-black/80 px-2 py-1 rounded text-yellow-400 font-bold text-xs">
                    ★ {item.vote_average?.toFixed(1)}
                  </div>
                </div>
                <div className="mt-3">
                  <h3 className="font-bold text-sm text-white truncate group-hover:text-yellow-400">
                    {item.title || item.name}
                  </h3>
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>{item.release_date?.split('-')[0] || item.first_air_date?.split('-')[0]}</span>
                    <span className="uppercase border border-gray-600 px-1 rounded text-[10px]">
                      {item.original_language}
                    </span>
                  </div>
                </div>
              </Link>
            ) : null
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-gray-400">
          <p>No content found for this category.</p>
        </div>
      )}

      {movies.length > 0 && (
        <div className="flex justify-center mt-12">
          <button
            onClick={loadMore}
            disabled={loading}
            className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-3 px-8 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Loading...
              </>
            ) : (
              'Load More Movies'
            )}
          </button>
        </div>
      )}
    </>
  );
}
