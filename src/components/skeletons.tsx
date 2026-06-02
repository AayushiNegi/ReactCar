export function CarCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="skeleton aspect-[16/10]" />
      <div className="space-y-3 p-4">
        <div className="skeleton h-5 w-2/3 rounded" />
        <div className="skeleton h-4 w-1/3 rounded" />
        <div className="grid grid-cols-2 gap-2 pt-2">
          <div className="skeleton h-4 rounded" />
          <div className="skeleton h-4 rounded" />
          <div className="skeleton h-4 rounded" />
          <div className="skeleton h-4 rounded" />
        </div>
      </div>
    </div>
  );
}

export function CarGridSkeleton({ count = 9 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <CarCardSkeleton key={i} />
      ))}
    </div>
  );
}
