'use server';
import { cookies } from 'next/headers';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/server';
import { requireAdmin, requireOwner, optionalAdmin } from '@/lib/admin-auth';
import { getMovieDetails, getMovieSearch, getDiscoverPage, getTrendingMovies, IMAGE_BASE_URL } from '@/lib/tmdb';
import { fetchCitedBoxOffice } from '@/lib/gemini-boxoffice';
import { industryForLanguage } from '@/lib/categories';
import { normalizeTitle } from '@/lib/movie-utils.mjs';
import { sortBoxOfficeRows } from '@/lib/boxoffice';

const DEFAULT_WELCOME = 'Welcome to AB Reviews Box Office. Sourced collections, honest reviews and latest channel videos.';
function db() { return createClient(cookies()); }
function mergeRows(oldRows, newRows) {
  const map = new Map();
  for (const row of [...(oldRows || []), ...(newRows || [])]) {
    const key = `${String(row.day || '').trim().toLowerCase()}|${String(row.territory || '').trim().toLowerCase()}`;
    if (row.day && row.amount) map.set(key, row);
  }
  return sortBoxOfficeRows([...map.values()]);
}
async function upsertImported(supabase, user, movie, details = null) {
  const full = details || movie;
  const tmdbId = String(full.id || movie.id);
  const { data: existing } = await supabase.from('news').select('*').eq('tmdb_id', tmdbId).maybeSingle();
  const trailer = full.videos?.results?.find((v) => v.site === 'YouTube' && v.type === 'Trailer') || full.videos?.results?.find((v) => v.site === 'YouTube');
  const payload = {
    tmdb_id: tmdbId,
    title: normalizeTitle(full.title || full.name || movie.title || movie.name),
    content: existing?.content && existing.content.length > 20 ? existing.content : (full.overview || movie.overview || 'Story details are not available yet.'),
    image_url: full.poster_path ? `${IMAGE_BASE_URL}${full.poster_path}` : (existing?.image_url || null),
    video_key: trailer?.key || existing?.video_key || null,
    release_date: full.release_date || full.first_air_date || existing?.release_date || null,
    rating: Number(full.vote_average) > 0 ? full.vote_average : (existing?.rating || null),
    industry: existing?.industry || industryForLanguage(full.original_language || movie.original_language),
    published: true,
    updated_at: new Date().toISOString(),
  };
  let row;
  if (existing) {
    const { data, error } = await supabase.from('news').update(payload).eq('id', existing.id).select('*').single();
    if (error) throw error; row = data;
  } else {
    const { data, error } = await supabase.from('news').insert({ ...payload, box_office_data: [], author_id: user.id }).select('*').single();
    if (error) throw error; row = data;
  }
  await supabase.from('movies_metadata').upsert({ tmdb_id: tmdbId, title: payload.title, poster_url: payload.image_url, release_date: payload.release_date, language: full.original_language || movie.original_language || null, industry: payload.industry, updated_at: new Date().toISOString() }, { onConflict: 'tmdb_id' });
  return { row, created: !existing };
}
export async function getWelcomeMessage() {
  try {
    const { data } = await db().from('site_settings').select('value').eq('key', 'welcome_message').maybeSingle();
    return { message: data?.value?.published_message || DEFAULT_WELCOME, visible: data?.value?.visible !== false, draft: data?.value?.draft_message || data?.value?.published_message || DEFAULT_WELCOME };
  } catch { return { message: DEFAULT_WELCOME, visible: true, draft: DEFAULT_WELCOME }; }
}
export async function saveWelcomeMessage(input) {
  try {
    const { supabase } = await requireAdmin();
    const current = await getWelcomeMessage();
    const value = { draft_message: String(input?.draft || '').trim() || current.draft, published_message: input?.publish ? (String(input?.draft || '').trim() || current.message) : current.message, visible: input?.visible !== undefined ? Boolean(input.visible) : current.visible };
    const { error } = await supabase.from('site_settings').upsert({ key:'welcome_message', value, updated_at:new Date().toISOString() }, { onConflict:'key' });
    if (error) throw error;
    return { success:true, message:input?.publish ? 'Welcome message published in the marquee ticker.' : 'Welcome draft saved.', ...value };
  } catch (e) { return { success:false, error:e.message }; }
}
export async function getNotifications() {
  try {
    const supabase = db();
    const [{ data: box }, { data: news }] = await Promise.all([
      supabase.from('news').select('id,title,tmdb_id,box_office_data,box_office_source,box_office_label,updated_at,created_at').not('tmdb_id','is',null).order('updated_at',{ascending:false}).limit(20),
      supabase.from('news').select('id,title,created_at').is('tmdb_id',null).eq('published',true).order('created_at',{ascending:false}).limit(5),
    ]);
    const boxItems = (box || []).filter((m) => Array.isArray(m.box_office_data) && m.box_office_data.length).slice(0,5).map((m) => ({ id:`box-${m.id}`, type:'Box office', title:normalizeTitle(m.title), detail:`${m.box_office_label || 'Estimate'} · ${m.box_office_source || 'Source recorded'}`, href:m.tmdb_id ? `/movie/${m.tmdb_id}` : '/box-office', date:m.updated_at || m.created_at }));
    const newsItems = (news || []).map((n) => ({ id:`news-${n.id}`, type:'News', title:n.title, detail:'Latest AB Reviews update', href:`/news/${n.id}`, date:n.created_at }));
    return [...boxItems, ...newsItems].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,8);
  } catch { return []; }
}
export async function getCatalog() {
  try {
    const { data, error } = await db().from('news').select('*').not('tmdb_id','is',null).eq('published',true).order('release_date',{ascending:false});
    if (error) throw error;
    const seen = new Map();
    for (const movie of data || []) {
      const key = String(movie.tmdb_id || normalizeTitle(movie.title).toLowerCase());
      const old = seen.get(key);
      if (!old || (movie.box_office_data?.length || 0) > (old.box_office_data?.length || 0)) seen.set(key, { ...movie, title:normalizeTitle(movie.title), box_office_data:mergeRows(old?.box_office_data, movie.box_office_data) });
    }
    return [...seen.values()].sort((a,b)=>new Date(b.release_date || 0)-new Date(a.release_date || 0));
  } catch { return []; }
}
export async function getAdminCounts() {
  try {
    const { supabase } = await requireAdmin();
    const counts = {};
    for (const [key, table, filter] of [['movies','news',(q)=>q.not('tmdb_id','is',null)],['boxOffice','news',(q)=>q.not('tmdb_id','is',null)],['news','news',(q)=>q.is('tmdb_id',null)],['videos','youtube_videos',(q)=>q]]) {
      let query = supabase.from(table).select('*',{count:'exact',head:true}); query = filter(query);
      const { count } = await query; counts[key] = count || 0;
    }
    const catalog = await getCatalog();
    counts.boxOffice = catalog.filter((m)=>m.box_office_data?.length).length;
    counts.missing = catalog.filter((m)=>m.release_date && new Date(m.release_date) <= new Date() && !m.box_office_data?.length && !m.ott_note).length;
    return { success:true, counts };
  } catch (e) { return { success:false, error:e.message, counts:{} }; }
}
export async function importTmdbMovie(movie, pin = false) {
  try {
    const { supabase, user } = await requireAdmin();
    const details = await getMovieDetails(movie.id);
    const { row, created } = await upsertImported(supabase, user, movie, details || movie);
    if (pin) await pinHeroMovie(row.tmdb_id);
    return { success:true, created, movie:row, message:pin ? `${row.title} imported and pinned to hero.` : created ? `${row.title} imported.` : `${row.title} already published and updated. No duplicate created.` };
  } catch (e) { return { success:false, error:e.message }; }
}
export async function pinHeroMovie(tmdbId) {
  try {
    const { supabase } = await requireAdmin();
    await supabase.from('movies_metadata').update({ is_featured:false }).neq('tmdb_id', String(tmdbId));
    const { error } = await supabase.from('movies_metadata').upsert({ tmdb_id:String(tmdbId), is_featured:true, hero_pinned_at:new Date().toISOString(), updated_at:new Date().toISOString() }, { onConflict:'tmdb_id' });
    if (error) throw error;
    return { success:true, message:'Pinned to hero. It will show in the centre of the home page.' };
  } catch (e) { return { success:false, error:e.message }; }
}
export async function deleteImportedMovie(tmdbId) {
  try {
    const { supabase } = await requireAdmin();
    await supabase.from('custom_trending').delete().eq('tmdb_id', String(tmdbId));
    await supabase.from('movies_metadata').delete().eq('tmdb_id', String(tmdbId));
    const { error } = await supabase.from('news').delete().eq('tmdb_id', String(tmdbId));
    if (error) throw error;
    return { success:true, message:'Movie deleted from the website catalog.' };
  } catch (e) { return { success:false, error:e.message }; }
}
export async function bulkSyncMovies(target = 50) {
  try {
    const { supabase, user } = await requireAdmin();
    const existing = new Set((await getCatalog()).map((m)=>String(m.tmdb_id)));
    let added = 0; let checked = 0;
    for (let page = 1; page <= 12 && added < target; page += 1) {
      const data = await getDiscoverPage(page, page % 3 === 0 ? 'bollywood' : page % 3 === 1 ? 'all' : 'pan-india');
      for (const movie of data?.results || []) {
        checked += 1;
        if (existing.has(String(movie.id))) continue;
        await upsertImported(supabase, user, movie, movie);
        existing.add(String(movie.id)); added += 1;
        if (added >= target) break;
      }
    }
    const counts = await getAdminCounts();
    return { success:true, added, checked, counts:counts.counts, message:`Bulk Sync added ${added} new films. Total movies now ${counts.counts.movies || existing.size}.` };
  } catch (e) { return { success:false, error:e.message }; }
}
export async function hydrateMissingPosters() {
  try {
    const { supabase } = await requireAdmin();
    const catalog = await getCatalog();
    const missing = catalog.filter((m)=>!m.image_url).slice(0,50);
    let updated = 0;
    for (const movie of missing) {
      const details = await getMovieDetails(movie.tmdb_id);
      if (details?.poster_path) {
        const url = `${IMAGE_BASE_URL}${details.poster_path}`;
        await supabase.from('news').update({ image_url:url, updated_at:new Date().toISOString() }).eq('id', movie.id);
        await supabase.from('movies_metadata').upsert({ tmdb_id:String(movie.tmdb_id), poster_url:url, updated_at:new Date().toISOString() }, { onConflict:'tmdb_id' });
        updated += 1;
      }
    }
    return { success:true, checked:missing.length, updated, message:`Checked ${missing.length} missing posters and updated ${updated}. Films with no TMDB poster keep a clean title fallback.` };
  } catch (e) { return { success:false, error:e.message }; }
}
export async function moveListMovie(category, tmdbId, direction) {
  try {
    const { supabase } = await requireAdmin();
    const { data, error } = await supabase.from('custom_trending').select('*').eq('category', category).order('sort_order',{ascending:true}).order('created_at',{ascending:true});
    if (error) throw error;
    const rows = data || [];
    const index = rows.findIndex((r)=>String(r.tmdb_id)===String(tmdbId));
    const swap = index + (direction === 'up' ? -1 : 1);
    if (index < 0 || swap < 0 || swap >= rows.length) return { success:true, message:'Already at the edge of the list.' };
    await Promise.all(rows.map((row,i)=>supabase.from('custom_trending').update({ sort_order:i }).eq('id', row.id)));
    await supabase.from('custom_trending').update({ sort_order:swap }).eq('id', rows[index].id);
    await supabase.from('custom_trending').update({ sort_order:index }).eq('id', rows[swap].id);
    return { success:true, message:`Moved ${direction}.` };
  } catch (e) { return { success:false, error:e.message }; }
}
export async function addDirectImportToList(movie, category) {
  const imported = await importTmdbMovie(movie, false);
  if (!imported.success) return imported;
  try {
    const { supabase } = await requireAdmin();
    const { data } = await supabase.from('custom_trending').select('sort_order').eq('category',category).order('sort_order',{ascending:false}).limit(1);
    await supabase.from('custom_trending').upsert({ tmdb_id:String(movie.id), category, sort_order:(data?.[0]?.sort_order || 0)+1 }, { onConflict:'tmdb_id,category' });
    return { success:true, message:`${imported.movie.title} imported directly and added to the page list.` };
  } catch (e) { return { success:false, error:e.message }; }
}
async function saveFetchedRows(supabase, movie, fetched) {
  if (!fetched.rows?.length && !fetched.direct_ott) return false;
  const rows = mergeRows(movie.box_office_data, fetched.rows);
  const payload = { box_office_data:rows, box_office_source:fetched.rows?.[0]?.source || movie.box_office_source || null, box_office_label:fetched.rows?.[0]?.label || 'Estimate', updated_at:new Date().toISOString() };
  if (fetched.direct_ott) payload.ott_note = `Direct OTT release. Source: ${fetched.ott_source_name || 'Trusted source'} ${fetched.ott_source_url || ''}`.trim();
  const { error } = await supabase.from('news').update(payload).eq('id', movie.id);
  if (error) throw error;
  return true;
}
export async function publishFetchedBoxOffice(movieId, fetched, pin = false) {
  try {
    const { supabase } = await requireAdmin();
    const { data: movie, error } = await supabase.from('news').select('*').eq('id', movieId).single();
    if (error) throw error;
    await saveFetchedRows(supabase, movie, fetched);
    if (pin && movie.tmdb_id) await pinHeroMovie(movie.tmdb_id);
    return { success:true, message:'Published to the website database, movie detail Box Office section, Box Tracker, Day Wise Collection and home ticker.', links:{ detail:movie.tmdb_id ? `/movie/${movie.tmdb_id}` : '/box-office', dayWise:'/day-wise', tracker:'/box-office' } };
  } catch (e) { return { success:false, error:e.message }; }
}
export async function fetchTrendingLive(industry = 'All Industries') {
  try {
    await requireAdmin();
    const category = industry === 'Bollywood' ? 'bollywood' : industry === 'South Indian' ? 'south-indian' : industry === 'Pan India' ? 'pan-india' : industry === 'Hollywood' ? 'hollywood' : 'all';
    const data = await getTrendingMovies(category);
    const movies = (data?.results || []).slice(0,8);
    const results = [];
    for (const movie of movies) results.push({ movie, fetched:await fetchCitedBoxOffice(movie.title || movie.name) });
    return { success:true, results, message:'Trending films fetched. Check cited rows before publishing.' };
  } catch (e) { return { success:false, error:e.message, results:[] }; }
}
export async function ensureMissingCollection(movieId) {
  try {
    const catalog = await getCatalog();
    const movie = catalog.find((m)=>String(m.id)===String(movieId) || String(m.tmdb_id)===String(movieId));
    if (!movie) return { success:false, error:'Movie is not in the website catalog yet. Import it from Admin Desk first.' };
    if (movie.box_office_data?.length) return { success:true, movie, rows:movie.box_office_data, message:'Sourced collection is already published.' };
    if (movie.ott_note) return { success:true, movie, rows:[], direct_ott:true, message:movie.ott_note };
    const fetched = await fetchCitedBoxOffice(movie.title);
    const admin = await optionalAdmin();
    let saved = false;
    if (admin && (fetched.rows?.length || fetched.direct_ott)) saved = await saveFetchedRows(admin.supabase, movie, fetched);
    return { success:fetched.success, movie, ...fetched, saved, message:fetched.message + (saved ? ' Saved to the website.' : admin ? '' : ' Visitor view only. Admin publish saves it for everyone.') };
  } catch (e) { return { success:false, error:e.message }; }
}
export async function fetchAllMissingCollections(limit = 10) {
  try {
    const { supabase } = await requireAdmin();
    const catalog = await getCatalog();
    const missing = catalog.filter((m)=>m.release_date && new Date(m.release_date) <= new Date() && !m.box_office_data?.length && !m.ott_note).slice(0, Math.min(limit, 20));
    let filled = 0; let ott = 0; let notAvailable = 0; const details = [];
    for (const movie of missing) {
      const fetched = await fetchCitedBoxOffice(movie.title);
      if (fetched.rows?.length) { await saveFetchedRows(supabase, movie, fetched); filled += 1; }
      else if (fetched.direct_ott) { await saveFetchedRows(supabase, movie, fetched); ott += 1; }
      else notAvailable += 1;
      details.push({ title:movie.title, status:fetched.status, message:fetched.message });
    }
    return { success:true, checked:missing.length, filled, ott, notAvailable, details, message:`Checked ${missing.length} missing films. Filled ${filled}, direct OTT ${ott}, no trusted source ${notAvailable}. Run again for the next batch.` };
  } catch (e) { return { success:false, error:e.message }; }
}
function cleanQuestion(question) {
  return String(question || '').replace(/box office|collection|rating|cast|director|producer|budget|trailer|kitna|kya hai|batao|please|\?/gi,' ').replace(/\s+/g,' ').trim();
}
export async function askAssistant(question) {
  try {
    const name = cleanQuestion(question) || String(question || '').trim();
    const catalog = await getCatalog();
    let movie = catalog.find((m)=>normalizeTitle(m.title).toLowerCase() === name.toLowerCase()) || catalog.find((m)=>normalizeTitle(m.title).toLowerCase().includes(name.toLowerCase()));
    let tmdb = null;
    const search = await getMovieSearch(name);
    const first = search.results?.[0];
    if (first) tmdb = await getMovieDetails(first.id);
    if (!movie && first) movie = catalog.find((m)=>String(m.tmdb_id)===String(first.id));
    let fetched = null; let saved = false;
    if (!movie?.box_office_data?.length) {
      fetched = await fetchCitedBoxOffice(tmdb?.title || movie?.title || name);
      const admin = await optionalAdmin();
      if (admin && movie && (fetched.rows?.length || fetched.direct_ott)) saved = await saveFetchedRows(admin.supabase, movie, fetched);
    }
    const cast = tmdb?.credits?.cast?.slice(0,6).map((p)=>p.name) || [];
    const director = tmdb?.credits?.crew?.find((p)=>p.job==='Director')?.name || null;
    const producer = tmdb?.credits?.crew?.find((p)=>p.job==='Producer')?.name || null;
    const rows = movie?.box_office_data?.length ? movie.box_office_data : (fetched?.rows || []);
    if (!tmdb && !movie && !rows.length) return { success:false, answer:'Not available. No trusted website or internet source gave verified data for this question.', sources:fetched?.sources || [] };
    return { success:true, title:tmdb?.title || movie?.title || name, rating:tmdb?.vote_average || movie?.rating || null, votes:tmdb?.vote_count || null, release_date:tmdb?.release_date || movie?.release_date || null, cast, director, producer, budget:tmdb?.budget || null, overview:tmdb?.overview || movie?.content || null, rows, direct_ott:fetched?.direct_ott || Boolean(movie?.ott_note), ott_note:movie?.ott_note || null, saved, sources:fetched?.sources || [], citations:fetched?.citations || [], message:rows.length ? 'Answer uses website data first, then cited trusted internet rows where needed.' : fetched?.message || 'Movie data found. Collection is not available from a trusted source yet.' };
  } catch (e) { return { success:false, answer:`Not available. ${e.message}`, sources:[] }; }
}
export async function saveCriticReview(input) {
  try {
    const { supabase, user } = await requireAdmin();
    const rating = Math.max(0, Math.min(5, Number(input.rating) || 0));
    if (input.tmdb_id) {
      const { data: movie } = await supabase.from('news').select('*').eq('tmdb_id', String(input.tmdb_id)).maybeSingle();
      if (movie) {
        const { error } = await supabase.from('news').update({ critic_rating:rating, review_text:String(input.review || ''), ab_verdict:String(input.verdict || ''), updated_at:new Date().toISOString() }).eq('id', movie.id);
        if (error) throw error;
        return { success:true, message:'5 Star Critic Review saved on the movie page.' };
      }
    }
    const { error } = await supabase.from('news').insert({ title:String(input.title || 'AB Reviews critic review'), content:String(input.review || ''), critic_rating:rating, review_text:String(input.review || ''), ab_verdict:String(input.verdict || ''), article_type:'review', published:true, author_id:user.id });
    if (error) throw error;
    return { success:true, message:'Critic review published in Reviews and Articles.' };
  } catch (e) { return { success:false, error:e.message }; }
}
export async function saveCustomArticle(input) {
  try {
    const { supabase, user } = await requireAdmin();
    const { error } = await supabase.from('news').insert({ title:String(input.title || '').trim(), content:String(input.content || '').trim(), image_url:String(input.image_url || '').trim() || null, article_type:'article', published:input.published !== false, author_id:user.id });
    if (error) throw error;
    return { success:true, message:'Custom article published in Reviews and Articles.' };
  } catch (e) { return { success:false, error:e.message }; }
}
function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set in Netlify environment variables. Add it server side only, then redeploy.');
  return createSupabaseClient(url, key, { auth:{ autoRefreshToken:false, persistSession:false } });
}
function temporaryPassword() { return `AB-${Math.random().toString(36).slice(2,8)}-${Math.random().toString(36).slice(2,8)}!9`; }
export async function listAdminAccess() {
  try {
    await requireOwner();
    const { data, error } = await serviceClient().from('profiles').select('*').in('role',['owner','admin','editor']).order('created_at',{ascending:true});
    if (error) throw error;
    return { success:true, users:data || [] };
  } catch (e) { return { success:false, error:e.message, users:[] }; }
}
export async function createAdminAccess(email, role = 'editor') {
  try {
    await requireOwner();
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail.includes('@')) throw new Error('Enter a valid email.');
    const password = temporaryPassword();
    const service = serviceClient();
    const { data, error } = await service.auth.admin.createUser({ email:cleanEmail, password, email_confirm:true });
    if (error) throw error;
    await service.from('profiles').upsert({ id:data.user.id, email:cleanEmail, role:['admin','editor'].includes(role) ? role : 'editor', status:'active' }, { onConflict:'id' });
    return { success:true, email:cleanEmail, temporaryPassword:password, message:'Admin account created. Share the temporary password privately once and ask the person to change it after login.' };
  } catch (e) { return { success:false, error:e.message }; }
}
export async function updateAdminAccess(userId, action) {
  try {
    const owner = await requireOwner();
    if (String(userId) === String(owner.user.id) && action !== 'reset') throw new Error('Owner access cannot be paused or removed here.');
    const service = serviceClient();
    if (action === 'pause') { await service.auth.admin.updateUserById(userId, { ban_duration:'876000h' }); await service.from('profiles').update({ status:'paused' }).eq('id', userId); return { success:true, message:'Access paused. The user is blocked from Admin Desk.' }; }
    if (action === 'resume') { await service.auth.admin.updateUserById(userId, { ban_duration:'none' }); await service.from('profiles').update({ status:'active' }).eq('id', userId); return { success:true, message:'Access resumed.' }; }
    if (action === 'reset') { const password = temporaryPassword(); const { error } = await service.auth.admin.updateUserById(userId, { password }); if (error) throw error; return { success:true, temporaryPassword:password, message:'Temporary password reset. Share it privately once.' }; }
    if (action === 'remove') { await service.from('profiles').update({ role:'user', status:'paused' }).eq('id', userId); const { error } = await service.auth.admin.deleteUser(userId); if (error) throw error; return { success:true, message:'Admin access removed.' }; }
    throw new Error('Unknown action.');
  } catch (e) { return { success:false, error:e.message }; }
}
