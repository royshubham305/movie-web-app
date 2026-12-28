import Link from 'next/link';
import { getCatalog } from '@/app/actions/final';
import { getTrendingMovies } from '@/lib/tmdb';
import MovieCard from '@/components/MovieCard';
export const metadata={title:'Movies'};
export default async function MoviesPage(){
  const catalog=await getCatalog();
  const tmdb=await getTrendingMovies('all');
  const seen=new Set(catalog.map((m)=>String(m.tmdb_id)));
  const extra=(tmdb?.results||[]).filter((m)=>!seen.has(String(m.id)));
  const movies=[...catalog.map((m)=>({id:m.tmdb_id,title:m.title,poster_path:m.image_url,release_date:m.release_date,vote_average:m.rating,overview:m.content})),...extra];
  return <div className="space-y-8"><header className="border-b border-white/10 pb-6"><h1 className="text-4xl text-ivory md:text-6xl">Movies</h1><p className="mt-3 text-muted">Imported films first, then live TMDB trending films. Search by movie name from the top bar.</p></header>
  {movies.length?<div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">{movies.map((movie)=><MovieCard key={movie.id} movie={movie}/>)}</div>:<p className="border border-white/10 p-8 text-muted">No movies are available yet. Check TMDB environment variables or import films from Admin Desk.</p>}
  <Link href="/day-wise" className="link-gold">Open Day Wise Collection</Link></div>;
}
