'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

export async function getBoxOfficeMovies() {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  try {
    // Fetch movies that have box office data
    const { data, error } = await supabase
      .from('news')
      .select('id, title, image_url, box_office_data, release_date, rating')
      .not('box_office_data', 'is', null)
      .order('release_date', { ascending: false });

    if (error) {
      console.error('Error fetching box office movies:', error);
      return [];
    }

    // Filter out items where box_office_data is empty array or invalid
    const validMovies = data.filter(movie => 
      Array.isArray(movie.box_office_data) && movie.box_office_data.length > 0
    );

    return validMovies;
  } catch (error) {
    console.error('Exception fetching box office movies:', error);
    return [];
  }
}
