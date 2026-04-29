import { getBoxOfficeMovies } from '@/app/actions/boxoffice';
import BoxOfficeChart from '@/components/BoxOfficeChart';
import Image from 'next/image';

export const metadata = {
  title: 'Box Office Collections - AB Reviews',
  description: 'Track daily box office collections of latest movies.',
};

export default async function BoxOfficePage() {
  const movies = await getBoxOfficeMovies();

  // Helper to calculate total
  const calculateTotal = (data) => {
    let sum = 0;
    let currency = '';
    
    data.forEach(d => {
      const val = parseFloat(d.amount?.toString().replace(/[^0-9.]/g, '') || 0);
      sum += val;
      // Try to detect currency/unit from first item if possible, or just append "Cr" if common
      if (!currency && d.amount?.toString().includes('Cr')) currency = ' Cr';
      if (!currency && d.amount?.toString().includes('Lakh')) currency = ' Lakh';
    });
    
    // Format nicely
    return sum.toFixed(2).replace(/\.00$/, '') + (currency || ' Cr');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white py-12">
      <div className="container mx-auto px-4 md:px-6">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-yellow-600">
            Box Office Collections
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Daily tracking of box office performance for the latest releases. 
            Official figures updated regularly.
          </p>
        </header>

        {movies.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/50 rounded-2xl border border-slate-800">
            <h2 className="text-2xl font-bold text-slate-500 mb-2">No Data Available</h2>
            <p className="text-slate-400">Box office collections will appear here once updated.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {movies.map((movie) => (
              <div key={movie.id} className="flex flex-col lg:flex-row gap-8 items-start bg-slate-900/30 p-6 rounded-2xl border border-slate-800/50 hover:border-slate-700 transition-colors">
                
                {/* Movie Info Side */}
                <div className="w-full lg:w-1/4 flex flex-row lg:flex-col gap-6 items-center lg:items-start text-center lg:text-left">
                  <div className="relative w-32 h-48 lg:w-48 lg:h-72 flex-shrink-0 rounded-xl overflow-hidden shadow-2xl border border-slate-700">
                    {movie.image_url ? (
                      movie.image_url.startsWith('http') ? (
                        <img
                          src={movie.image_url}
                          alt={movie.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Image
                          src={movie.image_url}
                          alt={movie.title}
                          fill
                          className="object-cover"
                        />
                      )
                    ) : (
                      <div className="w-full h-full bg-slate-800 flex items-center justify-center text-slate-600 font-bold">
                        No Poster
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2">{movie.title}</h2>
                    <div className="flex flex-wrap gap-2 justify-center lg:justify-start mb-4">
                        <span className="bg-slate-800 text-slate-300 text-xs px-2 py-1 rounded border border-slate-700">
                            {new Date(movie.release_date).getFullYear()}
                        </span>
                        {movie.rating && (
                             <span className="bg-yellow-500/10 text-yellow-500 text-xs px-2 py-1 rounded border border-yellow-500/20 font-bold">
                                ⭐ {movie.rating}
                            </span>
                        )}
                    </div>
                  </div>
                </div>

                {/* Chart Side */}
                <div className="w-full lg:w-3/4">
                  <BoxOfficeChart 
                    data={movie.box_office_data} 
                    title={movie.title} 
                    total={calculateTotal(movie.box_office_data)}
                  />
                  
                  {/* Data Table (Optional/Collapsible could be added here, but chart is requested) */}
                  <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                     {movie.box_office_data.slice(0, 6).map((d, i) => (
                         <div key={i} className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 text-center">
                             <div className="text-xs text-slate-500 mb-1">{d.day}</div>
                             <div className="font-bold text-yellow-400">{d.amount}</div>
                         </div>
                     ))}
                     {movie.box_office_data.length > 6 && (
                         <div className="bg-slate-800/30 p-3 rounded-lg border border-slate-700/30 text-center flex items-center justify-center">
                             <span className="text-xs text-slate-400">+{movie.box_office_data.length - 6} more days</span>
                         </div>
                     )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
