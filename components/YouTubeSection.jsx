import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Play } from 'lucide-react';
import { getYouTubeSectionVideos } from '@/lib/youtube';
import { formatDate } from '@/lib/movie-utils.mjs';

export default async function YouTubeSection({ limit = 6, showViewAll = true }) {
  const { videos, configured } = await getYouTubeSectionVideos(limit);
  return <section aria-labelledby="youtube-heading">
    <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-3">
      <div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold/80">AB Reviews channel</p><h2 id="youtube-heading" className="mt-1 text-2xl text-ivory md:text-3xl">YouTube videos</h2></div>
      {showViewAll && <Link href="/youtube" className="link-gold">View all <ArrowRight size={15} aria-hidden="true" /></Link>}
    </div>
    {videos.length ? <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((video)=><article key={video.video_id} className="group">
        <a href={video.watch_url} target="_blank" rel="noreferrer" className="block">
          <div className="relative aspect-video overflow-hidden border border-white/10 bg-raised">
            <Image src={video.thumbnail_url} alt={video.title} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
            <span className="absolute inset-0 grid place-items-center bg-black/20"><span className="grid h-12 w-12 place-items-center rounded-full bg-gold text-ink"><Play size={20} fill="currentColor" aria-hidden="true" /></span></span>
          </div>
          <h3 className="mt-4 line-clamp-2 text-lg leading-snug text-ivory group-hover:text-gold">{video.title}</h3>
          {video.published_at && <p className="numeric mt-2 text-xs text-white/45">{formatDate(video.published_at)}</p>}
        </a></article>)}
    </div> : <p className="border border-white/10 px-6 py-12 text-center text-sm text-muted">{configured ? 'Latest channel videos are not available right now. Admin added videos will appear here.' : 'YouTube videos will appear here after the YouTube API key is added on the server, or after admin adds a video.'}</p>}
  </section>;
}
