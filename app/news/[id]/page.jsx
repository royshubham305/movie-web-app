import { createClient } from '@/utils/supabase/server';
import { normalizeTitle, ratingDisplay } from '@/lib/movie-utils.mjs';
import { cookies } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Banknote, Star } from 'lucide-react';
import { sortBoxOfficeRows } from '@/lib/boxoffice';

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

  let boxOfficeData = [];
  try {
    if (Array.isArray(post.box_office_data)) {
      boxOfficeData = post.box_office_data;
    } else if (typeof post.box_office_data === 'string') {
      boxOfficeData = JSON.parse(post.box_office_data);
    }
  } catch (error) {
    console.error('Error parsing box_office_data:', error);
  }

  boxOfficeData = sortBoxOfficeRows(boxOfficeData);

  const published = new Date(post.created_at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <Link
        href="/news"
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ivory"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        All news
      </Link>

      <article>
        <header className="border-b border-white/10 pb-8">
          <p className="numeric mb-4 text-xs uppercase tracking-[0.16em] text-white/40">{published}</p>
          <h1 className="max-w-3xl text-4xl leading-[1.02] text-ivory md:text-5xl">{normalizeTitle(post.title)}</h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
            {post.release_date && <span>Released {post.release_date}</span>}
            {ratingDisplay(post) && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-gold">
                <Star size={14} aria-hidden="true" className="fill-gold" />
                {ratingDisplay(post).rating.toFixed(1)} / 10
              </span>
            )}
          </div>
        </header>

        {post.video_key && (
          <div className="mt-8 aspect-video w-full overflow-hidden border border-white/10 bg-black">
            <iframe
              src={`https://www.youtube.com/embed/${post.video_key}`}
              className="h-full w-full"
              allowFullScreen
              title={`${normalizeTitle(post.title)} trailer`}
            />
          </div>
        )}

        <div className="mt-10 grid gap-10 md:grid-cols-[240px_minmax(0,1fr)]">
          {post.image_url && (
            <div className="relative mx-auto aspect-[2/3] w-48 overflow-hidden border border-white/10 bg-raised md:mx-0 md:w-full">
              <Image
                src={post.image_url}
                alt={`${normalizeTitle(post.title)} poster`}
                fill
                sizes="240px"
                className="object-cover"
              />
            </div>
          )}

          <div className="min-w-0">
            <div className="whitespace-pre-wrap text-[1.02rem] leading-[1.75] text-ivory/75">
              {post.content}
            </div>

            {boxOfficeData.length > 0 && (
              <section className="mt-10" aria-labelledby="box-office-heading">
                <h2 id="box-office-heading" className="mb-4 flex items-center gap-2 border-b border-white/10 pb-3 text-xl text-ivory">
                  <Banknote size={18} aria-hidden="true" className="text-gold" />
                  Box office collection
                </h2>
                <div className="overflow-x-auto border border-white/10">
                  <table className="w-full border-collapse text-left text-sm">
                    <caption className="sr-only">Box office collection by day</caption>
                    <thead>
                      <tr className="text-[11px] uppercase tracking-[0.16em] text-white/40">
                        <th scope="col" className="px-4 py-3 font-semibold">Day</th>
                        <th scope="col" className="px-4 py-3 text-right font-semibold">Collection</th>
                      </tr>
                    </thead>
                    <tbody>
                      {boxOfficeData.map((row, index) => (
                        <tr key={index} className="border-t border-white/10">
                          <td className="px-4 py-3 text-ivory/80">{row.day}</td>
                          <td className="numeric px-4 py-3 text-right font-semibold text-gold">{row.amount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {post.tmdb_id && (
              <div className="mt-8">
                <Link href={`/movie/${post.tmdb_id}`} className="link-gold">
                  See the film details →
                </Link>
              </div>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
