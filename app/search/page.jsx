import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';
import { searchMoviesAction } from '@/app/actions/tmdb';
import { IMAGE_BASE_URL } from '@/lib/tmdb';

export const metadata = {
  title: 'Search Results - AB Reviews',
  description: 'Search for movies and news.',
};

export default async function SearchPage({ searchParams }) {
  const query = searchParams.q || '';
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  // Search in news table (Local)
  const { data: localPosts, error: localError } = await supabase
    .from('news')
    .select('*')
    .ilike('title', `%${query}%`)
    .order('created_at', { ascending: false });

  if (localError) {
    console.error('Search error:', localError);
  }

  // Search in TMDB (API)
  const tmdbResults = await searchMoviesAction(query);
  const tmdbMovies = tmdbResults?.results || [];

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 border-l-4 border-yellow-500 pl-4">
          Search Results for &quot;{query}&quot;
        </h1>
        
        {/* Local News Results */}
        {localPosts && localPosts.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-yellow-400">Site News & Reviews</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {localPosts.map((post) => (
                <Link 
                  href={post.tmdb_id ? `/movie/${post.tmdb_id}` : `/news/${post.id}`} 
                  key={post.id} 
                  className="block group h-full"
                >
                  <div className="bg-slate-800 rounded-lg overflow-hidden border border-slate-700 hover:border-yellow-500 transition-all duration-300 h-full hover:shadow-xl hover:shadow-yellow-900/20">
                    <div className="relative aspect-video w-full">
                      <Image 
                        src={post.image_url || '/placeholder.jpg'} 
                        alt={post.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {post.rating && (
                        <div className="absolute top-2 right-2 bg-black/80 px-2 py-1 rounded text-yellow-400 font-bold text-xs flex items-center border border-yellow-500/30">
                          <span className="mr-1">★</span> {Number(post.rating).toFixed(1)}
                        </div>
                      )}
                      <div className="absolute top-2 left-2 bg-yellow-600/90 px-2 py-1 rounded text-white font-bold text-xs shadow-lg">
                        NEWS / POST
                      </div>
                    </div>
                    <div className="p-5 flex flex-col h-[calc(100%-aspect-video)]">
                      <h2 className="text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-yellow-400 transition-colors">
                        {post.title}
                      </h2>
                      <p className="text-gray-400 text-sm line-clamp-3 mb-4 flex-grow">
                        {post.content}
                      </p>
                      <div className="mt-auto pt-4 border-t border-slate-700 text-xs text-gray-500 flex justify-between items-center">
                        <span>{new Date(post.created_at).toLocaleDateString()}</span>
                        <span className="group-hover:translate-x-1 transition-transform text-yellow-500 font-medium">
                          Read More →
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* TMDB Results */}
        {tmdbMovies && tmdbMovies.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-blue-400">Movies from Database (TMDB)</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {tmdbMovies.map((movie) => (
                movie.poster_path ? (
                  <div key={movie.id} className="relative group bg-slate-800 rounded-lg overflow-hidden border border-slate-700 hover:border-blue-500 transition-all duration-300">
                     <div className="relative aspect-[2/3] w-full">
                      <Image 
                        src={`${IMAGE_BASE_URL}${movie.poster_path}`}
                        alt={movie.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2 right-2 bg-black/80 px-2 py-1 rounded text-yellow-400 font-bold text-xs">
                        ★ {movie.vote_average?.toFixed(1)}
                      </div>
                    </div>
                    <div className="p-3">
                      <h3 className="font-bold text-sm text-white truncate group-hover:text-blue-400">{movie.title}</h3>
                      <p className="text-xs text-gray-400">{movie.release_date?.split('-')[0]}</p>
                    </div>
                  </div>
                ) : null
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {(!localPosts?.length && !tmdbMovies?.length) && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 bg-slate-800/50 rounded-lg border border-slate-700/50">
            <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p className="text-xl font-medium">No results found for &quot;{query}&quot;</p>
            <p className="mt-2 text-sm opacity-70">Try searching for a different keyword.</p>
          </div>
        )}
      </div>
    </div>
  );
}
