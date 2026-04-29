import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';

export const dynamic = 'force-dynamic';

export default async function NewsPage() {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const { data: news } = await supabase
    .from('news')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-white border-l-4 border-purple-500 pl-4">Latest News</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {news?.map((item) => (
          <Link href={`/news/${item.id}`} key={item.id} className="block group">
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
              <div className="p-6 flex-1 flex flex-col">
                <h2 className="text-xl font-bold text-white mb-2 group-hover:text-purple-400 transition-colors">
                  {item.title}
                </h2>
                <p className="text-gray-400 text-sm mb-4 line-clamp-3 flex-1">
                  {item.content}
                </p>
                <div className="text-gray-500 text-xs mt-auto">
                  {new Date(item.created_at).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </div>
              </div>
            </div>
          </Link>
        ))}
        
        {(!news || news.length === 0) && (
          <p className="text-gray-400">No news updates yet.</p>
        )}
      </div>
    </div>
  );
}
