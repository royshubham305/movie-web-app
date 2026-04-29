import { getCategoryMovies } from '@/lib/tmdb';
import CategoryMovieList from '@/components/CategoryMovieList';

export async function generateMetadata({ params }) {
  const { slug } = params;
  const title = slug.charAt(0).toUpperCase() + slug.slice(1);
  return {
    title: `${title} Movies & Shows - AB Reviews`,
    description: `Latest popular ${title} movies and web series.`,
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = params;
  const data = await getCategoryMovies(slug);
  const items = data?.results || [];

  const title = slug === 'ott' ? 'OTT / Web Series' : slug.charAt(0).toUpperCase() + slug.slice(1);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 border-l-4 border-yellow-500 pl-4">
          Popular in {title}
        </h1>

        <CategoryMovieList initialMovies={items} slug={slug} />
      </div>
    </div>
  );
}
