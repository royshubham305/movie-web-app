'use server'

import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { getMovieDetails } from '@/lib/tmdb'

// Admin Check Helper
async function checkAdmin() {
  const cookieStore = cookies()
  const supabase = createClient(cookieStore)
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') throw new Error('Unauthorized')
  return supabase
}

export async function addMovieMetadata(prevState, formData) {
  const tmdb_id = formData.get('tmdb_id')
  
  try {
    const supabase = await checkAdmin()
    
    // Check if exists
    const { data: existing } = await supabase
      .from('movies_metadata')
      .select('tmdb_id')
      .eq('tmdb_id', tmdb_id)
      .single()

    if (existing) {
      return { message: 'Movie already exists in database', type: 'error' }
    }

    const { error } = await supabase
      .from('movies_metadata')
      .insert({ tmdb_id, box_office_collection: '0' })
    
    if (error) throw error
    return { message: 'Movie initialized in Supabase', type: 'success' }
  } catch (e) {
    return { message: e.message, type: 'error' }
  }
}

export async function updateBoxOffice(prevState, formData) {
  const tmdb_id = formData.get('tmdb_id')
  const collection = formData.get('collection')

  try {
    const supabase = await checkAdmin()
    
    const { error } = await supabase
      .from('movies_metadata')
      .upsert({ tmdb_id, box_office_collection: collection, updated_at: new Date().toISOString() })
    
    if (error) throw error
    return { message: 'Box office updated successfully', type: 'success' }
  } catch (e) {
    return { message: e.message, type: 'error' }
  }
}

export async function toggleFeatured(prevState, formData) {
  const tmdb_id = formData.get('tmdb_id')
  const is_featured = formData.get('is_featured') === 'true'

  try {
    const supabase = await checkAdmin()
    
    const { error } = await supabase
      .from('movies_metadata')
      .upsert({ tmdb_id, is_featured, updated_at: new Date().toISOString() })
    
    if (error) throw error
    return { message: `Movie ${is_featured ? 'featured' : 'unfeatured'} successfully`, type: 'success' }
  } catch (e) {
    return { message: e.message, type: 'error' }
  }
}

export async function publishPost(prevState, formData) {
  const title = formData.get('title')
  const content = formData.get('content')
  const image_url = formData.get('image_url')
  const tmdb_id = formData.get('tmdb_id')
  
  try {
    const supabase = await checkAdmin()
    const { data: { user } } = await supabase.auth.getUser()

    const { error } = await supabase
      .from('news')
      .insert({ 
        title, 
        content, 
        image_url,
        tmdb_id,
        author_id: user.id,
        published: true
      })
    
    if (error) throw error
    return { message: 'News published successfully', type: 'success' }
  } catch (e) {
    return { message: e.message, type: 'error' }
  }
}

// Custom Trending Actions

export async function addCustomTrending(tmdb_id, category) {
  try {
    const supabase = await checkAdmin()
    
    const { error } = await supabase
      .from('custom_trending')
      .insert({ tmdb_id, category })
      
    if (error) {
      if (error.code === '23505') return { success: true, message: 'Movie already in list (updated)' };
      throw error;
    }
    
    return { success: true, message: 'Added to trending' };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

export async function removeCustomTrending(tmdb_id, category) {
  try {
    const supabase = await checkAdmin()
    
    const { error } = await supabase
      .from('custom_trending')
      .delete()
      .match({ tmdb_id, category })
      
    if (error) throw error;
    
    return { success: true, message: 'Removed from trending' };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

export async function getCustomTrendingIDs(category) {
  try {
    const cookieStore = cookies()
    const supabase = createClient(cookieStore)
    // No admin check needed for reading
    
    const { data, error } = await supabase
      .from('custom_trending')
      .select('tmdb_id')
      .eq('category', category)
      .order('created_at', { ascending: false })
      
    if (error) throw error;
    return data.map(row => row.tmdb_id);
  } catch (e) {
    console.error('Error fetching custom trending:', e);
    return [];
  }
}

// Popular Custom Actions (Reusing custom_trending table with 'popular_' prefix)

export async function addCustomPopular(tmdb_id, category) {
  return addCustomTrending(tmdb_id, `popular_${category}`);
}

export async function removeCustomPopular(tmdb_id, category) {
  return removeCustomTrending(tmdb_id, `popular_${category}`);
}

export async function getCustomPopularMovies(category) {
  return getCustomTrendingMovies(`popular_${category}`);
}

export async function getCustomTrendingMovies(category) {
  const ids = await getCustomTrendingIDs(category);
  if (ids.length === 0) return null;
  
  try {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    // Fetch local data for these IDs from 'news' table
    // Convert IDs to strings just in case
    const idStrings = ids.map(id => id.toString());
    
    const { data: localPosts } = await supabase
      .from('news')
      .select('*')
      .in('tmdb_id', idStrings);

    const localMap = new Map(localPosts?.map(post => [post.tmdb_id, post]) || []);

    // Reconstruct list in correct order (DB-ONLY, No TMDB Fallback)
    const movies = [];
    for (const id of ids) {
        const idStr = id.toString();
        const post = localMap.get(idStr);
        if (post) {
            movies.push({
                id: parseInt(post.tmdb_id),
                title: post.title,
                overview: post.content,
                poster_path: post.image_url, // MovieCard now handles absolute URLs
                release_date: post.release_date,
                vote_average: parseFloat(post.rating || '0'),
                video_key: post.video_key,
                revenue: post.box_office_data
            });
        }
    }

    return movies;
  } catch (e) {
    console.error('Error fetching custom trending movies:', e);
    return [];
  }
}

export async function getAllCustomLists() {
  try {
    const supabase = await checkAdmin();
    const { data, error } = await supabase
      .from('custom_trending')
      .select('tmdb_id, category');

    if (error) throw error;

    const trendingIds = new Set();
    const popularIds = new Set();

    data.forEach(row => {
      // Ensure we handle both string and number types
      const id = row.tmdb_id.toString();
      if (row.category.startsWith('popular_')) {
        popularIds.add(id);
      } else {
        trendingIds.add(id);
      }
    });

    return { 
      success: true, 
      trending: Array.from(trendingIds), 
      popular: Array.from(popularIds) 
    };
  } catch (e) {
    console.error('getAllCustomLists error:', e);
    return { success: false, error: e.message };
  }
}

// Movie Editor Actions

export async function getMoviePosts() {
  try {
    const supabase = await checkAdmin();
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data };
  } catch (e) {
    console.error('getMoviePosts error:', e);
    return { success: false, error: e.message };
  }
}

export async function updateMoviePost(prevState, formData) {
  try {
    const supabase = await checkAdmin();
    
    const id = formData.get('id');
    const title = formData.get('title');
    const content = formData.get('content');
    const image_url = formData.get('image_url');
    const video_key = formData.get('video_key');
    const release_date = formData.get('release_date');
    const ratingRaw = formData.get('rating');
    const rating = ratingRaw === '' ? null : ratingRaw;
    const box_office_data = JSON.parse(formData.get('box_office_data') || '[]');
    const published = formData.get('published') === 'true';

    const { error } = await supabase
      .from('news')
      .update({
        title,
        content,
        image_url,
        video_key,
        release_date,
        rating,
        box_office_data,
        published,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) throw error;
    
    return { type: 'success', message: 'Movie post updated successfully' };
  } catch (e) {
    console.error('updateMoviePost error:', e);
    return { type: 'error', message: e.message };
  }
}

export async function deleteMoviePost(id) {
  try {
    const supabase = await checkAdmin();
    
    const { error } = await supabase
      .from('news')
      .delete()
      .eq('id', id);

    if (error) throw error;
    
    return { success: true, message: 'Movie post deleted successfully' };
  } catch (e) {
    console.error('deleteMoviePost error:', e);
    return { success: false, message: e.message };
  }
}

export async function createMoviePost(prevState, formData) {
  try {
    const supabase = await checkAdmin();
    const { data: { user } } = await supabase.auth.getUser();

    const title = formData.get('title');
    const content = formData.get('content');
    const image_url = formData.get('image_url');
    const video_key = formData.get('video_key');
    const tmdb_id = formData.get('tmdb_id');
    const release_date = formData.get('release_date');
    const ratingRaw = formData.get('rating');
    const rating = ratingRaw === '' ? null : ratingRaw;
    const box_office_data = JSON.parse(formData.get('box_office_data') || '[]');
    // Check for published flag in formData, default to true if not present (legacy behavior)
    // But since we want to control it, we should check if it's explicitly 'false'
    const publishedRaw = formData.get('published');
    const published = publishedRaw !== null ? publishedRaw === 'true' : true;

    if (!tmdb_id) throw new Error("TMDB ID is required");

    // Check if exists
    const { data: existing } = await supabase
      .from('news')
      .select('id')
      .eq('tmdb_id', tmdb_id)
      .single();

    if (existing) {
      return { type: 'error', message: 'A post for this movie already exists.' };
    }

    const { error } = await supabase
      .from('news')
      .insert({
        title,
        content,
        image_url,
        video_key,
        tmdb_id,
        release_date,
        rating,
        box_office_data,
        author_id: user.id,
        published
      });

    if (error) throw error;
    
    return { type: 'success', message: 'Movie post created successfully' };
  } catch (e) {
    console.error('createMoviePost error:', e);
    return { type: 'error', message: e.message };
  }
}

// New Actions for Revenue/Post Management

export async function getMoviePostByTmdbId(tmdb_id) {
  try {
    const supabase = await checkAdmin();
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('tmdb_id', tmdb_id)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "Row not found"
    
    return { success: true, data };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

export async function createOrUpdateMoviePost(data) {
  try {
    const supabase = await checkAdmin();
    const { data: { user } } = await supabase.auth.getUser();

    const payload = {
      tmdb_id: data.tmdb_id,
      title: data.title,
      content: data.content,
      image_url: data.image_url,
      video_key: data.video_key,
      release_date: data.release_date,
      rating: data.rating === '' ? null : data.rating,
      box_office_data: data.box_office_data,
      published: data.published !== undefined ? data.published : true,
      updated_at: new Date().toISOString()
    };

    if (!payload.tmdb_id) throw new Error("TMDB ID is required");

    // Check if exists
    const { data: existing } = await supabase
      .from('news')
      .select('id')
      .eq('tmdb_id', payload.tmdb_id)
      .single();

    let error;
    if (existing) {
      // Update
      const { error: err } = await supabase
        .from('news')
        .update(payload)
        .eq('id', existing.id);
      error = err;
    } else {
      // Create
      const { error: err } = await supabase
        .from('news')
        .insert({ ...payload, author_id: user.id });
      error = err;
    }

    if (error) throw error;
    return { success: true, message: 'Saved successfully' };
  } catch (e) {
    console.error('createOrUpdateMoviePost error:', e);
    return { success: false, message: e.message };
  }
}
