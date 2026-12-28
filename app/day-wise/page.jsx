import { getCatalog } from '@/app/actions/final';
import DayWiseClient from '@/components/DayWiseClient';
export const metadata={title:'Day Wise Collection'};
export default async function DayWisePage(){const movies=await getCatalog();return <div className="space-y-8"><header className="border-b border-white/10 pb-6"><h1 className="text-4xl text-ivory md:text-6xl">Day Wise Collection</h1><p className="mt-3 max-w-3xl text-muted">Search every imported film. Bar graph, line graph and pie chart use sourced published rows only.</p></header><DayWiseClient movies={movies}/></div>;}
