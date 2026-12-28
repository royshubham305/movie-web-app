'use server';
import { getCatalog } from './final';
export async function getBoxOfficeMovies() {
  const catalog = await getCatalog();
  return catalog.filter((movie)=>Array.isArray(movie.box_office_data)&&movie.box_office_data.length>0)
    .sort((a,b)=>new Date(b.release_date||0)-new Date(a.release_date||0));
}
