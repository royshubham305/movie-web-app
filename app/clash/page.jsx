import { getCatalog } from '@/app/actions/final';
import ClashClient from '@/components/ClashClient';
export const metadata={title:'Clash Comparator'};
export default async function ClashPage(){const movies=await getCatalog();return <div className="space-y-8"><header className="border-b border-white/10 pb-6"><h1 className="text-4xl text-ivory md:text-6xl">Clash Comparator</h1><p className="mt-3 text-muted">Search both sides. Winner is calculated only from sourced published collection rows.</p></header><ClashClient movies={movies}/></div>;}
