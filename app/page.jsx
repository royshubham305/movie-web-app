import { getMovieDetails } from '@/lib/tmdb';
import { fetchHomeDataAction } from '@/app/actions/home';
import HomeFeed from '@/components/HomeFeed';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';

export default async function Home() {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  // Fetch featured movies from Supabase
  let featuredDB = [];
  try {
    const { data, error } = await supabase
      .from('movies_metadata')
      .select('tmdb_id')
      .eq('is_featured', true);
    
    if (error) {
      console.error('Supabase Error (Featured Movies):', error.message);
    } else {
      featuredDB = data || [];
    }
  } catch (err) {
    console.error('Exception fetching featured movies:', err);
  }

  // Fetch details for featured movies
  const featuredPromises = featuredDB?.map(item => getMovieDetails(item.tmdb_id)) || [];
  const featuredMovies = await Promise.all(featuredPromises);
  const validFeaturedMovies = featuredMovies.filter(m => m && m.id);

  // Fetch initial home data (Trending & Popular) using the centralized action
  // This ensures custom trending settings are respected on initial load
  const { trending, popular, trendingMode } = await fetchHomeDataAction('all');

  return (
    <div className="space-y-12">
      <HomeFeed 
        initialTrending={trending} 
        initialPopular={popular} 
        initialTrendingMode={trendingMode}
        featuredMovies={validFeaturedMovies} 
      />

      {/* Latest News Section */}
      <section>
        <div className="flex justify-between items-center mb-6 border-l-4 border-purple-500 pl-4">
          <h2 className="text-3xl font-bold">Latest News</h2>
          <Link href="/news" className="text-purple-400 hover:text-white transition">
            View All News →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <NewsSection />
        </div>
      </section>
    </div>
  );
}

async function NewsSection() {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  let news = [];
  try {
    const { data, error } = await supabase
      .from('news')
      .select('id, title, content, created_at, image_url')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(3);

    if (error) {
      console.error('Supabase Error (News):', error.message);
    } else {
      news = data || [];
    }
  } catch (err) {
    console.error('Exception fetching news:', err);
  }

  if (!news || news.length === 0) return <p className="text-gray-400 col-span-3">No news updates.</p>;

  return (
    <>
      {news.map((item) => (
        <Link href={`/news/${item.id}`} key={item.id} className="block group h-full">
          <div className="bg-slate-800 rounded-lg overflow-hidden shadow-lg border border-slate-700 h-full flex flex-col">
            {item.image_url && (
              <div className="relative h-48 w-full">
                <Image 
                  src={item.image_url} 
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            )}
            <div className="p-4 flex-1 flex flex-col">
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-purple-400 transition-colors line-clamp-2">
                {item.title}
              </h3>
              <p className="text-gray-400 text-sm mb-4 line-clamp-3 flex-1">
                {item.content}
              </p>
              <div className="text-gray-500 text-xs mt-auto">
                {new Date(item.created_at).toLocaleDateString()}
              </div>
            </div>
          </div>
        </Link>
      ))}
    </>
  );
}
