import { getMovieDetails } from '@/lib/tmdb';
import { fetchHomeDataAction } from '@/app/actions/home';
import HomeFeed from '@/components/HomeFeed';
import NewsCard from '@/components/NewsCard';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default async function Home() {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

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

  const featuredPromises = featuredDB?.map((item) => getMovieDetails(item.tmdb_id)) || [];
  const featuredMovies = await Promise.all(featuredPromises);
  const validFeaturedMovies = featuredMovies.filter((movie) => movie && movie.id);

  const { trending, popular, trendingMode } = await fetchHomeDataAction('all');

  return (
    <div className="space-y-20">
      <HomeFeed
        initialTrending={trending}
        initialPopular={popular}
        initialTrendingMode={trendingMode}
        featuredMovies={validFeaturedMovies}
      />

      <section aria-labelledby="latest-news-heading">
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-3">
          <h2 id="latest-news-heading" className="text-2xl text-ivory md:text-3xl">
            Latest news
          </h2>
          <Link href="/news" className="link-gold">
            View all
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-3">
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

  if (!news || news.length === 0) {
    return (
      <p className="col-span-full border border-white/10 px-6 py-12 text-center text-sm text-muted">
        No news stories have been published yet.
      </p>
    );
  }

  return (
    <>
      {news.map((item, index) => (
        <NewsCard key={item.id} post={item} priority={index === 0} />
      ))}
    </>
  );
}
