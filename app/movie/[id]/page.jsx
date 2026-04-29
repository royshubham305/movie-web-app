import Image from 'next/image';
import { getMovieDetails, IMAGE_BASE_URL, BACKDROP_BASE_URL } from '@/lib/tmdb';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import Link from 'next/link';

async function getSupabaseData(id) {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  
  // Fetch metadata
  const { data: metadata } = await supabase
    .from('movies_metadata')
    .select('*')
    .eq('tmdb_id', id)
    .single();

  // Fetch linked news post
  const { data: newsPost } = await supabase
    .from('news')
    .select('*')
    .eq('tmdb_id', id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();
  
  return { metadata, newsPost };
}

export default async function MovieDetail({ params }) {
  const { id } = params;
  
  // 1. Try fetching from local database (News/Custom Post) first
  const { metadata: extraData, newsPost } = await getSupabaseData(id);

  let movie = null;

  if (newsPost) {
    // If local post exists, construct movie object from it
    movie = {
      id: newsPost.tmdb_id || id,
      title: newsPost.title,
      overview: newsPost.content,
      poster_path: newsPost.image_url, // Might be absolute URL
      backdrop_path: null, // Custom posts might not have separate backdrop
      release_date: newsPost.release_date,
      vote_average: parseFloat(newsPost.rating || '0'),
      runtime: 0, // Not stored in news table
      genres: [],
      videos: newsPost.video_key ? { results: [{ site: 'YouTube', type: 'Trailer', key: newsPost.video_key }] } : { results: [] }
    };
  } 

  // 2. If no local post, OR if we want to try filling in missing details, fetch from TMDB
  // Note: If newsPost exists, we might still want TMDB for backdrop/genres/runtime if it's a real TMDB ID
  if (!movie || (newsPost && newsPost.tmdb_id)) {
    try {
      const tmdbMovie = await getMovieDetails(id);
      if (tmdbMovie) {
        if (!movie) {
          movie = tmdbMovie;
        } else {
          // Merge TMDB data into local movie object (fill missing fields)
          movie.backdrop_path = tmdbMovie.backdrop_path || movie.backdrop_path;
          movie.runtime = tmdbMovie.runtime || movie.runtime;
          movie.genres = tmdbMovie.genres || movie.genres;
          // Prefer local title/overview/video/rating if they exist in newsPost
        }
      }
    } catch (err) {
      console.warn(`TMDB fetch failed for ${id}, using local data only if available.`);
    }
  }

  if (!movie) {
    return <div className="text-center py-20 text-red-500">Movie not found</div>;
  }

  const trailer = movie.videos?.results?.find(
    (vid) => vid.site === 'YouTube' && vid.type === 'Trailer'
  ) || movie.videos?.results?.[0];

  return (
    <div className="text-white">
      {/* Backdrop Section */}
      <div className="relative h-[60vh] w-full">
        {movie.backdrop_path ? (
          <Image
            src={`${BACKDROP_BASE_URL}${movie.backdrop_path}`}
            alt={movie.title}
            fill
            className="object-cover opacity-50"
            priority
          />
        ) : movie.poster_path && movie.poster_path.startsWith('http') ? (
           // Fallback to poster as backdrop if no backdrop available (for custom movies)
           <div className="relative h-full w-full overflow-hidden">
             <Image
              src={movie.poster_path}
              alt={movie.title}
              fill
              className="object-cover opacity-30 blur-sm scale-110" // Blurring poster to make it look like backdrop
              priority
            />
           </div>
        ) : (
          <div className="absolute inset-0 bg-slate-900" />
        )}
        
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 p-4 md:p-8 container mx-auto">
          <h1 className="text-3xl md:text-6xl font-bold mb-4">{movie.title}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-base md:text-lg">
            <span className="text-yellow-500 font-bold">★ {typeof movie.vote_average === 'number' ? movie.vote_average.toFixed(1) : movie.vote_average}</span>
            <span>{movie.release_date}</span>
            <span>{movie.runtime > 0 ? `${movie.runtime} min` : 'N/A'}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {movie.genres?.map((g) => (
              <span key={g.id} className="bg-blue-600 px-3 py-1 rounded-full text-sm">
                {g.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="container mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-12">
        <div className="md:col-span-2 space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4">Overview</h2>
            <p className="text-gray-300 text-lg leading-relaxed">{movie.overview}</p>
          </section>

          {/* Box Office & Extra Data (Supabase) */}
          <section className="bg-slate-800 p-6 rounded-lg border border-slate-700">
            <h2 className="text-xl font-bold mb-4 text-yellow-400">Exclusive Insights</h2>
            
            {/* Display Detailed Box Office from News Post if available */}
            {newsPost && newsPost.box_office_data && newsPost.box_office_data.length > 0 ? (
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-white">Box Office Collection</h3>
                  <Link href={`/news/${newsPost.id}`} className="text-sm text-purple-400 hover:text-purple-300">
                    View Full Report →
                  </Link>
                </div>
                <div className="overflow-x-auto rounded-lg border border-slate-600">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-900 text-gray-300">
                        <th className="p-3 border-b border-slate-700">Day</th>
                        <th className="p-3 border-b border-slate-700">Collection</th>
                      </tr>
                    </thead>
                    <tbody>
                      {newsPost.box_office_data.map((row, index) => (
                        <tr key={index} className="border-b border-slate-700 hover:bg-slate-700/50 bg-slate-800">
                          <td className="p-3 text-white">{row.day}</td>
                          <td className="p-3 text-green-400 font-bold">{row.amount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* Fallback to legacy metadata */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm text-gray-400 uppercase">Box Office Collection</h3>
                  <p className="text-xl font-semibold">
                    {extraData?.box_office_collection || 'Data not available yet'}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm text-gray-400 uppercase">OTT Availability</h3>
                  <div className="flex gap-2 mt-1">
                    {extraData?.ott_providers ? (
                      extraData.ott_providers.map((provider, idx) => (
                        <span key={idx} className="bg-green-600 px-2 py-1 rounded text-sm">
                          {provider.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-500">Not updated</span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Trailer */}
          {trailer && (
            <section>
              <h2 className="text-2xl font-bold mb-4">Official Trailer</h2>
              <div className="aspect-video">
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${trailer.key}`}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="rounded-lg shadow-lg"
                ></iframe>
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="relative aspect-[2/3] w-full rounded-lg overflow-hidden shadow-xl border border-slate-600">
            {movie.poster_path?.startsWith('http') ? (
              <img 
                src={movie.poster_path}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Image
                src={movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : '/placeholder-movie.jpg'}
                alt={movie.title}
                width={400}
                height={600}
                className="rounded-lg shadow-xl w-full"
              />
            )}
          </div>
          
          <div className="bg-slate-800 p-4 rounded-lg">
            <h3 className="font-bold mb-2">Production Companies</h3>
            <ul className="text-sm text-gray-400 space-y-1">
              {movie.production_companies?.map(c => (
                <li key={c.id}>{c.name}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
