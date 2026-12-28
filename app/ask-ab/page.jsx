import AskAssistant from '@/components/AskAssistant';
export const metadata={title:'Ask AB AI Assistant'};
export default function AskPage(){return <div className="space-y-8"><header className="border-b border-white/10 pb-6"><h1 className="text-4xl text-ivory md:text-6xl">Ask AB AI Assistant</h1><p className="mt-3 max-w-3xl text-muted">Website data first. If collection is missing or latest data is needed, trusted internet sources are checked with citations. Not available appears only when no trusted source supports the answer.</p></header><AskAssistant/></div>;}
