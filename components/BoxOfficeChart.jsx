'use client';

import { useMemo } from 'react';
import { formatAmount } from '@/lib/format';
import { sortBoxOfficeRows } from '@/lib/boxoffice';

const MAX_SPARSE_DAYS = 4;

export default function BoxOfficeChart({ data }) {
  const chartData = useMemo(() => {
    if (!data || !Array.isArray(data)) return [];

    const parsed = sortBoxOfficeRows(data).map((entry) => {
      const value = parseFloat(entry.amount?.toString().replace(/[^0-9.]/g, '') || 0);
      return { ...entry, value };
    });

    const maxValue = Math.max(...parsed.map((entry) => entry.value), 1);

    return parsed.map((entry) => ({
      ...entry,
      height: (entry.value / maxValue) * 100,
    }));
  }, [data]);

  if (!chartData.length) return null;

  const isSparse = chartData.length <= MAX_SPARSE_DAYS;

  return (
    <figure>
      {isSparse ? (
        <div className="border-t border-white/10">
          {chartData.map((entry, index) => (
            <div
              key={`${entry.day}-${index}`}
              className="group flex items-center gap-4 border-b border-white/10 py-3.5"
            >
              <span className="w-16 shrink-0 text-[11px] uppercase tracking-[0.14em] text-white/40">
                {entry.day}
              </span>
              <span className="relative h-1.5 flex-1" aria-hidden="true">
                <span
                  className="absolute inset-y-0 left-0 bg-white/25 transition-colors duration-200 group-hover:bg-gold"
                  style={{ width: `${Math.max(entry.height, 2)}%` }}
                />
              </span>
              <span className="numeric w-32 shrink-0 text-right text-sm font-semibold text-ivory">
                {formatAmount(entry.amount)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="relative">
          <div
            className="pointer-events-none absolute inset-x-0 bottom-6 top-0 flex flex-col justify-between"
            aria-hidden="true"
          >
            {[0, 1, 2, 3].map((line) => (
              <div key={line} className="border-t border-white/[0.05]" />
            ))}
          </div>

          <div className="relative flex h-52 items-stretch gap-2 overflow-x-auto [scrollbar-width:none] sm:gap-3 [&::-webkit-scrollbar]:hidden">
            {chartData.map((entry, index) => (
              <div
                key={`${entry.day}-${index}`}
                className="group flex min-w-[36px] max-w-[72px] flex-1 flex-col"
                title={`${entry.day}: ${formatAmount(entry.amount)}`}
              >
                <div className="relative flex flex-1 items-end">
                  <div
                    role="img"
                    aria-label={`${entry.day}: ${formatAmount(entry.amount)}`}
                    className="w-full bg-white/15 transition-colors duration-200 group-hover:bg-gold"
                    style={{ height: `${Math.max(entry.height, 3)}%` }}
                  />
                  <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap border border-white/10 bg-ink px-2 py-1 text-[11px] text-ivory group-hover:block">
                    {formatAmount(entry.amount)}
                  </span>
                </div>
                <span className="mt-2 h-4 truncate text-center text-[10px] text-white/35">
                  {entry.day}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      <figcaption className="mt-3 flex justify-between border-t border-white/10 pt-3 text-[11px] text-white/35">
        <span>Daily reported collection</span>
        <span className="numeric">
          {chartData.length} {chartData.length === 1 ? 'day' : 'days'}
        </span>
      </figcaption>
    </figure>
  );
}
