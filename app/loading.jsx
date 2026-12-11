export default function Loading() {
  return (
    <div className="space-y-8" aria-label="Loading" role="status">
      <div className="h-10 w-2/3 max-w-xl animate-pulse bg-white/[0.06]" />
      <div className="h-[420px] w-full animate-pulse border border-white/10 bg-raised sm:h-[520px]" />
      <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index}>
            <div className="aspect-[2/3] w-full animate-pulse border border-white/10 bg-raised" />
            <div className="mt-3 h-4 w-4/5 animate-pulse bg-white/[0.07]" />
            <div className="mt-2 h-3 w-1/3 animate-pulse bg-white/[0.05]" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading content…</span>
    </div>
  );
}
