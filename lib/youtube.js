import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { AB_REVIEWS_CHANNEL_ID, youtubeThumbnail, youtubeWatchUrl } from './youtube-utils.mjs';

export async function getLatestChannelVideos(limit = 6) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return { videos: [], configured: false };
  try {
    const params = new URLSearchParams({ part:'snippet', channelId:process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL_ID || AB_REVIEWS_CHANNEL_ID, maxResults:String(limit), order:'date', type:'video', key });
    const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`, { next:{ revalidate:900 } });
    if (!res.ok) throw new Error(`YouTube API ${res.status}`);
    const data = await res.json();
    const videos = (data.items || []).map((item) => ({
      video_id:item.id?.videoId, title:item.snippet?.title || 'AB Reviews video',
      thumbnail_url:item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.medium?.url || youtubeThumbnail(item.id?.videoId),
      published_at:item.snippet?.publishedAt || null, source:'channel'
    })).filter((v)=>v.video_id);
    return { videos, configured:true };
  } catch (error) { console.error('YouTube fetch failed:', error.message); return { videos:[], configured:true, error:true }; }
}
export async function getPublishedAdminVideos(limit = 12) {
  try {
    const supabase = createClient(cookies());
    const { data, error } = await supabase.from('youtube_videos').select('*').eq('published', true).order('created_at',{ascending:false}).limit(limit);
    if (error) throw error;
    return (data || []).map((v)=>({...v, thumbnail_url:v.thumbnail_url || youtubeThumbnail(v.video_id), source:'admin'}));
  } catch { return []; }
}
export async function getYouTubeSectionVideos(limit = 6) {
  const [adminVideos, channel] = await Promise.all([getPublishedAdminVideos(limit), getLatestChannelVideos(limit)]);
  const seen=new Set(); const videos=[];
  for (const video of [...adminVideos, ...channel.videos]) {
    if (!video.video_id || seen.has(video.video_id)) continue;
    seen.add(video.video_id); videos.push({...video, watch_url:youtubeWatchUrl(video.video_id)});
    if (videos.length>=limit) break;
  }
  return { videos, configured:channel.configured, error:channel.error || false };
}
