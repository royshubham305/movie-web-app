'use client';

import { useMemo } from 'react';

export default function BoxOfficeChart({ data, title, total }) {
  const chartData = useMemo(() => {
    if (!data || !Array.isArray(data)) return [];
    
    // Parse amounts to numbers for height calculation
    const parsed = data.map(d => {
      // Extract numeric value from string (e.g., "15 Cr" -> 15, "10.5" -> 10.5)
      const num = parseFloat(d.amount?.toString().replace(/[^0-9.]/g, '') || 0);
      return { ...d, value: num };
    });

    const maxVal = Math.max(...parsed.map(d => d.value), 1);
    
    return parsed.map(d => ({
      ...d,
      height: (d.value / maxVal) * 100 // Percentage height
    }));
  }, [data]);

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg hover:border-yellow-500/50 transition-colors">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xl font-bold text-white mb-1">{title}</h3>
          <p className="text-sm text-slate-400">Box Office Collection</p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-extrabold text-yellow-500">{total}</span>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Total Gross</p>
        </div>
      </div>

      {/* Chart Area */}
      <div className="h-48 flex items-end gap-2 md:gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {chartData.map((item, index) => (
          <div key={index} className="flex flex-col items-center gap-2 group min-w-[60px]">
             {/* Tooltip */}
            <div className="opacity-0 group-hover:opacity-100 absolute -mt-8 bg-black text-white text-xs px-2 py-1 rounded transition-opacity whitespace-nowrap z-10 pointer-events-none">
              {item.amount}
            </div>
            
            {/* Bar */}
            <div 
              className="w-full bg-slate-700 rounded-t-md relative group-hover:bg-yellow-500 transition-all duration-300"
              style={{ height: `${Math.max(item.height, 4)}%` }} // Min height 4% for visibility
            >
              {/* Shine effect */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Label */}
            <div className="text-xs text-slate-400 font-medium text-center w-full truncate px-1">
              {item.day}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
