import { getMovieDetails } from '@/lib/tmdb';
import { fetchHomeDataAction } from '@/app/actions/home';
import HomeFeed from '@/components/HomeFeed';
import NewsCard from '@/components/NewsCard';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { isFilmSpotlight, normalizeTitle, boxOfficeTotalCrore, formatCroreValue, formatDate } from '@/lib/movie-utils.mjs';
import { getBoxOfficeMovies } from '@/app/actions/boxoffice';
import YouTubeSection from '@/components/YouTubeSection';
import { CATEGORIES } from '@/lib/categories';
import { getCatalog } from '@/app/actions/final';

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
      <TodayBoxOfficeCard movies={validFeaturedMovies} />
      <HomeFeed
        initialTrending={trending}
        initialPopular={popular}
        initialTrendingMode={trendingMode}
        featuredMovies={validFeaturedMovies}
      />

      <section aria-labelledby="categories-heading">
        <div className="mb-6 border-b border-white/10 pb-3"><h2 id="categories-heading" className="text-2xl text-ivory md:text-3xl">Categories</h2></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {CATEGORIES.map((category)=><Link key={category.slug} href={`/category/${category.slug}`} className="border border-white/10 bg-raised/40 px-4 py-5 text-center font-semibold text-ivory transition-colors hover:border-gold/60 hover:text-gold">{category.label}</Link>)}
        </div>
      </section>

      <HomeBoxOfficeSection />

      <section aria-labelledby="latest-news-heading">
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-3">
          <h2 id="latest-news-heading" className="text-2xl text-ivory md:text-3xl">
            News and film spotlights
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

      <YouTubeSection limit={15} />

      <section aria-labelledby="about-heading" className="border border-white/10 bg-raised/40 p-6 md:p-10">
        <div className="grid items-center gap-8 md:grid-cols-[180px_minmax(0,1fr)]">
          <div className="relative mx-auto aspect-square w-36 overflow-hidden border border-gold/30 bg-ink md:w-full">
            <Image
              src="/ab-reviews-logo.png"
              alt="AB Reviews logo"
              fill
              sizes="180px"
              className="object-cover"
            />
          </div>
          <div>
            <h2 id="about-heading" className="text-2xl text-ivory md:text-3xl">
              About AB Reviews box office
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              AB Reviews box office tracks movie details and box office collections
              with clear sources and dates. Figures are shown only when a source is
              recorded. Missing data is shown as not available, never guessed.
            </p>
            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold/80">Founder</dt>
                <dd className="mt-1 text-ivory">Shivam Yadav (Bholu)</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold/80">Co Founder</dt>
                <dd className="mt-1 text-ivory">Shubham</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold/80">Manager</dt>
                <dd className="mt-1 text-ivory">Vivek Kumar Yadav</dd>
              </div>
            </dl>
          </div>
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
      .select('id, title, content, created_at, image_url, tmdb_id')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(12);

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

  // Real news first, film spotlights after. Old film pages are never
  // presented as latest news. Dates stay visible on every card.
  const realNews = news.filter((item) => !isFilmSpotlight(item));
  const spotlights = news.filter((item) => isFilmSpotlight(item));
  const ordered = [...realNews, ...spotlights].slice(0, 3);

  return (
    <>
      {ordered.map((item, index) => (
        <NewsCard
          key={item.id}
          post={item}
          priority={index === 0}
          href={item.tmdb_id ? `/movie/${item.tmdb_id}` : `/news/${item.id}`}
        />
      ))}
    </>
  );
}


async function HomeBoxOfficeSection() {
  const movies = await getBoxOfficeMovies();
  const sorted = [...movies].sort((a,b)=>(boxOfficeTotalCrore(b.box_office_data)||0)-(boxOfficeTotalCrore(a.box_office_data)||0)).slice(0,3);
  return (
    <section aria-labelledby="home-box-office-heading">
      <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-3">
        <h2 id="home-box-office-heading" className="text-2xl text-ivory md:text-3xl">Box office</h2>
        <Link href="/box-office" className="link-gold">View all <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
      {sorted.length ? <div className="grid gap-4 md:grid-cols-3">{sorted.map((movie)=>{
        const rows=movie.box_office_data||[]; const source=movie.box_office_source||rows.find((row)=>row.source)?.source; const label=movie.box_office_label||rows.find((row)=>row.label)?.label; const updated=formatDate(movie.updated_at||movie.created_at);
        return <article key={movie.id} className="border border-white/10 bg-raised/40 p-5">
          <h3 className="text-lg text-ivory">{movie.tmdb_id?<Link href={`/movie/${movie.tmdb_id}`} className="hover:text-gold">{normalizeTitle(movie.title)}</Link>:normalizeTitle(movie.title)}</h3>
          <p className="numeric mt-3 font-display text-3xl text-gold">{formatCroreValue(boxOfficeTotalCrore(rows))}</p>
          <p className="mt-3 text-xs leading-relaxed text-white/45">Source: {source||'Source not recorded'}{label?` · ${label}`:''}{updated?` · Updated ${updated}`:''}</p>
        </article>;})}</div> : <p className="border border-white/10 px-6 py-12 text-center text-sm text-muted">No sourced box office collections have been published yet.</p>}
    </section>
  );
}

async function TodayBoxOfficeCard({ movies }) {
  const catalog = await getCatalog();
  const latest = catalog.filter((m)=>m.box_office_data?.length).slice(0,5);
  const pinned = movies?.[0];
  return <section className="grid gap-6 border border-gold/25 bg-raised/50 p-6 md:grid-cols-[minmax(0,1fr)_360px] md:p-8">
    <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Pinned hero</p><h1 className="mt-3 text-4xl leading-none text-ivory md:text-6xl">{pinned ? normalizeTitle(pinned.title) : 'AB Reviews Box Office'}</h1><p className="mt-4 max-w-2xl leading-relaxed text-muted">{pinned?.overview || 'Sourced box office collections, day wise graphs, honest reviews and latest AB Reviews videos in one place.'}</p><div className="mt-6 flex flex-wrap gap-3">{pinned&&<Link href={`/movie/${pinned.id}`} className="bg-gold px-5 py-3 text-sm font-bold text-ink">Read Full Details</Link>}<Link href="/box-office" className="border border-white/20 px-5 py-3 text-sm font-semibold text-ivory">Box Tracker</Link><Link href="/ask-ab" className="border border-gold/50 px-5 py-3 text-sm font-semibold text-gold">Ask AB AI Assistant</Link></div></div>
    <aside className="border border-white/10 bg-ink/60 p-5"><h2 className="text-xl text-ivory">Today Box Office</h2><div className="mt-4 space-y-3">{latest.length?latest.map((m)=><Link key={m.id} href={`/movie/${m.tmdb_id}`} className="flex items-center justify-between gap-4 border-b border-white/10 pb-3 text-sm"><span className="font-semibold text-ivory">{m.title}<span className="block text-xs font-normal text-muted">{m.box_office_label || 'Estimate'} · {m.box_office_source || 'Source recorded'}</span></span><strong className="numeric text-gold">{formatCroreValue(boxOfficeTotalCrore(m.box_office_data))}</strong></Link>):<p className="text-sm text-muted">No sourced collection published yet. Admin Desk fetch will fill this card.</p>}</div><Link href="/box-office" className="link-gold mt-4">View Complete Report <ArrowRight size={15}/></Link></aside>
  </section>;
}
