import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { IMAGE_BASE_URL } from '@/lib/tmdb';

export default async function NewsDetailPage({ params }) {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const { data: post } = await supabase
    .from('news')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!post) {
    notFound();
  }

  // Ensure box_office_data is an array
  let boxOfficeData = [];
  try {
    if (Array.isArray(post.box_office_data)) {
      boxOfficeData = post.box_office_data;
    } else if (typeof post.box_office_data === 'string') {
      boxOfficeData = JSON.parse(post.box_office_data);
    }
  } catch (e) {
    console.error('Error parsing box_office_data:', e);
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Link href="/news" className="text-purple-400 hover:text-purple-300 mb-6 inline-block transition-colors duration-300 ease-in-out">
        ← Back to News
      </Link>
      
      <article className="bg-slate-800 rounded-lg p-6 md:p-8 border border-slate-700">
        <header className="mb-8">
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">{post.title}</h1>
          
          <div className="flex flex-wrap items-center gap-4 text-gray-400 text-sm">
            <span>
              Posted: {new Date(post.created_at).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
            {post.release_date && (
               <span className="bg-slate-700 px-2 py-1 rounded text-white">
                 Release: {post.release_date}
               </span>
            )}
            {post.rating && (
              <span className="text-yellow-500 font-bold text-base">★ {post.rating}</span>
            )}
          </div>
        </header>

        {post.video_key && (
          <div className="aspect-video w-full mb-8 rounded-xl overflow-hidden bg-black shadow-2xl">
            <iframe 
              src={`https://www.youtube.com/embed/${post.video_key}`}
              className="w-full h-full"
              allowFullScreen
              title="Movie Trailer"
            />
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-8">
          {/* Poster Section */}
          {post.image_url && (
            <div className="flex-shrink-0 w-full md:w-1/3 max-w-[300px] mx-auto md:mx-0">
              <div className="relative aspect-[2/3] w-full rounded-lg overflow-hidden shadow-xl border border-slate-600">
                {post.image_url.startsWith('http') ? (
                  // Use standard img tag for custom URLs to ensure compatibility
                  <img 
                    src={post.image_url} 
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Image 
                    src={`${IMAGE_BASE_URL}${post.image_url}`} 
                    alt={post.title}
                    fill
                    className="object-cover"
                  />
                )}
              </div>
            </div>
          )}

          {/* Content Section */}
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-3 border-b border-slate-700 pb-2">Overview</h3>
            <div className="prose prose-invert max-w-none whitespace-pre-wrap text-gray-300 leading-relaxed mb-8">
              {post.content}
            </div>

            {/* Box Office Collection Table */}
            {boxOfficeData && boxOfficeData.length > 0 && (
              <div className="mt-8 bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <span className="text-green-500">💰</span> Box Office Collection
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-800 text-gray-300 text-sm uppercase">
                        <th className="p-3 border-b border-slate-600">Day</th>
                        <th className="p-3 border-b border-slate-600">Collection</th>
                      </tr>
                    </thead>
                    <tbody>
                      {boxOfficeData.map((row, index) => (
                        <tr key={index} className="border-b border-slate-700 hover:bg-slate-700/50 transition-colors">
                          <td className="p-3 text-white font-medium">{row.day}</td>
                          <td className="p-3 text-green-400 font-bold">{row.amount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
