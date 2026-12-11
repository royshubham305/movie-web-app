import Link from 'next/link';
import { getCategoryMovies } from '@/lib/tmdb';
import CategoryMovieList from '@/components/CategoryMovieList';
import { CATEGORIES, getCategoryLabel } from '@/lib/categories';

const INTROS = {
  bollywood: 'Hindi-language cinema, from the big Friday releases to the films still being talked about.',
  hollywood: 'English-language releases and the films shaping the conversation right now.',
  tollywood: 'Telugu cinema, from the action spectacles to the breakouts.',
  anime: 'Japanese animation, from current series to enduring favourites.',
  ott: 'Series and films made for streaming, across English and Hindi.',
};

export async function generateMetadata({ params }) {
  const label = getCategoryLabel(params.slug);
  return {
    title: `${label} films & shows`,
    description: `Popular ${label.toLowerCase()} films and web series on AB Reviews.`,
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = params;
  const data = await getCategoryMovies(slug);
  const items = data?.results || [];
  const unavailable = data === null;
  const label = getCategoryLabel(slug);

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-5 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <h1 className="text-4xl leading-[0.98] text-ivory md:text-6xl">{label}</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted md:text-right">
          {INTROS[slug] || 'Popular films and series, updated as new titles arrive.'}
        </p>
      </header>

      <nav
        aria-label="Browse categories"
        className="-mt-4 flex gap-6 overflow-x-auto border-b border-white/10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {CATEGORIES.map((category) => (
          <Link
            key={category.slug}
            href={`/category/${category.slug}`}
            aria-current={category.slug === slug ? 'page' : undefined}
            className={`-mb-px shrink-0 border-b-2 pb-3 text-sm font-semibold transition-colors ${
              category.slug === slug
                ? 'border-gold text-ivory'
                : 'border-transparent text-white/45 hover:border-white/25 hover:text-ivory'
            }`}
          >
            {category.label}
          </Link>
        ))}
      </nav>

      {unavailable ? (
        <div className="border border-white/10 px-6 py-14">
          <p className="text-xl text-ivory">The catalogue did not answer.</p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            The film database is temporarily unreachable. Your connection is fine — try the request again.
          </p>
          <a
            href={`/category/${slug}`}
            className="mt-6 inline-flex border border-gold/60 px-5 py-2.5 text-sm font-semibold text-gold transition-colors hover:border-gold hover:bg-gold/10"
          >
            Try again
          </a>
        </div>
      ) : (
        <CategoryMovieList
          initialMovies={items}
          initialTotalPages={data?.total_pages || 1}
          slug={slug}
        />
      )}
    </div>
  );
}
