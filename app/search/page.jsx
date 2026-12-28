import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { Search, SearchX } from 'lucide-react';
import { searchMoviesAction } from '@/app/actions/tmdb';
import MovieCard from '@/components/MovieCard';
import NewsCard from '@/components/NewsCard';

export const metadata = {
  title: 'Search',
  description: 'Search any film by name across AB Reviews box office.',
};

const SUGGESTIONS = [
  { href: '/category/hollywood', label: 'Hollywood' },
  { href: '/category/bollywood', label: 'Bollywood' },
  { href: '/category/tollywood', label: 'Tollywood' },
  { href: '/category/anime', label: 'Anime' },
  { href: '/category/ott', label: 'OTT / Web series' },
];

export default async function SearchPage({ searchParams }) {
  const query = (searchParams.q || '').trim();
  const hasQuery = query.length > 0;

  let localPosts = [];
  let tmdbMovies = [];

  if (hasQuery) {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    const { data, error } = await supabase
      .from('news')
      .select('*')
      .ilike('title', `%${query}%`)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Search error:', error);
    } else {
      localPosts = data || [];
    }

    const tmdbResults = await searchMoviesAction(query);
    // Keep films without a poster. Old and upcoming titles often have none.
    tmdbMovies = tmdbResults?.results || [];
  }

  const totalResults = localPosts.length + tmdbMovies.length;

  return (
    <div className="space-y-14">
      <header className="max-w-3xl">
        <h1 className="text-4xl leading-[0.98] text-ivory md:text-5xl">
          {hasQuery ? <>Results for &ldquo;{query}&rdquo;</> : 'Search the catalogue'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {hasQuery
            ? `${totalResults} ${totalResults === 1 ? 'result' : 'results'} across site stories and the film catalogue.`
            : 'Type a movie name. Old, current and upcoming films all work. No year needed.'}
        </p>

        <form action="/search" method="get" role="search" className="mt-7 flex">
          <label htmlFor="site-search" className="sr-only">Search films, series and news</label>
          <div className="relative flex-1">
            <Search
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
            />
            <input
              id="site-search"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Type a movie name, any year"
              className="h-12 w-full border border-white/15 bg-white/[0.04] pl-11 pr-4 text-ivory outline-none placeholder:text-white/35 focus:border-gold/70"
            />
          </div>
          <button
            type="submit"
            className="h-12 shrink-0 bg-gold px-6 text-sm font-bold text-ink transition-colors hover:bg-amber-300"
          >
            Search
          </button>
        </form>
      </header>

      {!hasQuery && (
        <section className="max-w-3xl">
          <h2 className="mb-4 border-b border-white/10 pb-3 text-xl text-ivory">Browse an industry</h2>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border border-white/15 px-4 py-2 text-sm text-muted transition-colors hover:border-gold/50 hover:text-ivory"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>
      )}

      {hasQuery && localPosts.length > 0 && (
        <section aria-labelledby="site-stories-heading">
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-3">
            <h2 id="site-stories-heading" className="text-2xl text-ivory">From the site</h2>
            <span className="numeric text-xs text-white/40">
              {localPosts.length} {localPosts.length === 1 ? 'story' : 'stories'}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-3">
            {localPosts.map((post) => (
              <NewsCard
                key={post.id}
                post={post}
                href={post.tmdb_id ? `/movie/${post.tmdb_id}` : `/news/${post.id}`}
              />
            ))}
          </div>
        </section>
      )}

      {hasQuery && tmdbMovies.length > 0 && (
        <section aria-labelledby="catalogue-heading">
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-3">
            <h2 id="catalogue-heading" className="text-2xl text-ivory">In the catalogue</h2>
            <span className="numeric text-xs text-white/40">{tmdbMovies.length} films</span>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {tmdbMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} showMeta />
            ))}
          </div>
        </section>
      )}

      {hasQuery && totalResults === 0 && (
        <div className="flex flex-col items-start gap-3 border border-white/10 px-6 py-16">
          <SearchX size={24} aria-hidden="true" className="text-gold" />
          <p className="text-xl text-ivory">Nothing matches &ldquo;{query}&rdquo; yet.</p>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Check the spelling, try a shorter title, or browse by industry below.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.slice(0, 3).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border border-white/15 px-4 py-2 text-sm text-muted transition-colors hover:border-gold/50 hover:text-ivory"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
