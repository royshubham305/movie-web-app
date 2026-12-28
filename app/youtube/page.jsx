import YouTubeSection from '@/components/YouTubeSection';
export const metadata={title:'YouTube',description:'Latest AB Reviews channel videos.'};
export default function YouTubePage(){return <div className="space-y-10"><header className="border-b border-white/10 pb-6"><h1 className="text-4xl leading-[0.98] text-ivory md:text-6xl">YouTube</h1><p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">Latest 15 videos from the AB Reviews channel, refreshed automatically, plus videos selected by admin.</p></header><YouTubeSection limit={15} showViewAll={false}/></div>;}
