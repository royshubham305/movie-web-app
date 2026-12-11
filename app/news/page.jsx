import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import NewsCard from '@/components/NewsCard';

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

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-5 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <h1 className="text-4xl leading-[0.98] text-ivory md:text-6xl">Latest news</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted md:text-right">
          Release news, box office reports, and the stories worth following.
        </p>
      </header>

      {stories.length > 0 ? (
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {stories.map((story, index) => (
            <NewsCard key={story.id} post={story} priority={index === 0} />
          ))}
        </div>
      ) : (
        <p className="border border-white/10 px-6 py-16 text-center text-sm text-muted">
          No news stories have been published yet.
        </p>
      )}
    </div>
  );
}
