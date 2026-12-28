'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { getYouTubeVideosAdmin, saveYouTubeVideo, setYouTubeVideoPublished, deleteYouTubeVideo } from '@/app/actions/admin';
import { parseYouTubeVideoId, youtubeThumbnail } from '@/lib/youtube-utils.mjs';

export default function YouTubeManager(){
 const [videos,setVideos]=useState([]); const [url,setUrl]=useState(''); const [title,setTitle]=useState(''); const [published,setPublished]=useState(true);
 const [message,setMessage]=useState(''); const [loading,setLoading]=useState(true); const [saving,setSaving]=useState(false);
 async function load(){ const result=await getYouTubeVideosAdmin(); if(result.success) setVideos(result.data||[]); else setMessage(result.error||'Could not load videos. Run the latest database setup.'); setLoading(false); }
 useEffect(()=>{load();},[]);
 async function save(event){ event.preventDefault(); const videoId=parseYouTubeVideoId(url); if(!videoId){setMessage('Paste a valid YouTube video URL or video id.');return;} setSaving(true); const result=await saveYouTubeVideo({video_id:videoId,title:title.trim()||'AB Reviews video',published}); setSaving(false); setMessage(result.message||result.error||'Saved.'); if(result.success){setUrl('');setTitle('');load();} }
 async function toggle(video){ const result=await setYouTubeVideoPublished(video.id,!video.published); setMessage(result.message||result.error||'Updated.'); if(result.success) load(); }
 async function remove(video){ if(!window.confirm(`Delete ${video.title}?`)) return; const result=await deleteYouTubeVideo(video.id); setMessage(result.message||result.error||'Deleted.'); if(result.success) load(); }
 const previewId=parseYouTubeVideoId(url);
 return <div className="space-y-8">
  <div className="border border-white/10 p-6"><h2 className="text-xl text-ivory">YouTube videos</h2><p className="mt-1 text-sm text-muted">Latest channel videos come automatically when the server YouTube key is set. You can also add a selected video here. This panel never auto refreshes.</p>
  {message && <p role="status" className="mt-4 border border-gold/25 bg-gold/10 px-4 py-3 text-sm text-gold">{message}</p>}
  <form onSubmit={save} className="mt-6 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end">
   <label className="text-sm text-muted">YouTube URL or video id<input value={url} onChange={(e)=>setUrl(e.target.value)} required placeholder="https://www.youtube.com/watch?v=..." className="mt-1 h-11 w-full border border-white/15 bg-white/[0.04] px-3 text-sm text-ivory outline-none focus:border-gold/70"/></label>
   <label className="text-sm text-muted">Title<input value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="Video title" className="mt-1 h-11 w-full border border-white/15 bg-white/[0.04] px-3 text-sm text-ivory outline-none focus:border-gold/70"/></label>
   <button disabled={saving} className="h-11 bg-gold px-6 text-sm font-bold text-ink disabled:opacity-60">{saving?'Saving...':'Add video'}</button>
   <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={published} onChange={(e)=>setPublished(e.target.checked)} className="h-4 w-4 accent-yellow-500"/> Publish on website</label>
  </form>
  {previewId && <div className="relative mt-5 aspect-video max-w-sm overflow-hidden border border-white/10"><Image src={youtubeThumbnail(previewId)} alt="YouTube thumbnail preview" fill sizes="384px" className="object-cover"/></div>}
  </div>
  <div className="border border-white/10 p-6"><h3 className="text-lg text-ivory">Admin added videos</h3>
  {loading?<p className="mt-4 text-sm text-muted">Loading videos...</p>:videos.length?<div className="mt-5 divide-y divide-white/10">{videos.map((video)=><div key={video.id} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
    <div className="relative aspect-video w-40 shrink-0 overflow-hidden border border-white/10 bg-raised"><Image src={video.thumbnail_url||youtubeThumbnail(video.video_id)} alt={video.title} fill sizes="160px" className="object-cover"/></div>
    <div className="min-w-0 flex-1"><p className="font-semibold text-ivory">{video.title}</p><p className="mt-1 text-xs text-white/45">{video.published?'Published':'Hidden'} · {video.video_id}</p></div>
    <div className="flex gap-2"><button type="button" onClick={()=>toggle(video)} className="border border-white/15 px-3 py-2 text-sm text-ivory hover:border-gold/60">{video.published?'Hide':'Publish'}</button><button type="button" onClick={()=>remove(video)} className="border border-red-400/30 px-3 py-2 text-sm text-red-300">Delete</button></div>
  </div>)}</div>:<p className="mt-4 text-sm text-muted">No admin added videos yet.</p>}
  </div></div>;
}
