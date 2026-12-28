import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import NewsCard from '@/components/NewsCard';
import { isFilmSpotlight } from '@/lib/movie-utils.mjs';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'News',
  description: 'Release news, box office reports, and stories from the world of film.',
};

export default async function NewsPage() {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const { data: news } = await supabase
    .from('news')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false });

  const stories = news || [];
  const realNews = stories.filter((story) => !isFilmSpotlight(story));
  const spotlights = stories.filter((story) => isFilmSpotlight(story));

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-5 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <h1 className="text-4xl leading-[0.98] text-ivory md:text-6xl">News</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted md:text-right">
          Real news first with clear dates. Film spotlights are kept separate below.
        </p>
      </header>

      <section aria-labelledby="real-news-heading" className="space-y-6">
        <h2 id="real-news-heading" className="border-b border-white/10 pb-3 text-2xl text-ivory">
          Latest news
        </h2>
        {realNews.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {realNews.map((story, index) => (
              <NewsCard key={story.id} post={story} priority={index === 0} />
            ))}
          </div>
        ) : (
          <p className="border border-white/10 px-6 py-12 text-center text-sm text-muted">
            No news stories have been published yet.
          </p>
        )}
      </section>

      {spotlights.length > 0 && (
        <section aria-labelledby="spotlights-heading" className="space-y-6">
          <h2 id="spotlights-heading" className="border-b border-white/10 pb-3 text-2xl text-ivory">
            Film spotlights
          </h2>
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {spotlights.map((story) => (
              <NewsCard key={story.id} post={story} href={`/movie/${story.tmdb_id}`} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
