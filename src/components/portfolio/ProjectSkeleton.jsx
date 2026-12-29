export default function ProjectSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-navy-850/60">
      <div className="skeleton-shimmer aspect-video w-full" />
      <div className="p-5">
        <div className="flex items-center justify-between">
          <div className="skeleton-shimmer h-5 w-24 rounded-full" />
          <div className="skeleton-shimmer h-4 w-20 rounded" />
        </div>
        <div className="skeleton-shimmer mt-4 h-6 w-3/4 rounded" />
        <div className="skeleton-shimmer mt-3 h-4 w-full rounded" />
        <div className="skeleton-shimmer mt-2 h-4 w-5/6 rounded" />
        <div className="mt-4 flex gap-2">
          <div className="skeleton-shimmer h-5 w-16 rounded-md" />
          <div className="skeleton-shimmer h-5 w-20 rounded-md" />
          <div className="skeleton-shimmer h-5 w-14 rounded-md" />
        </div>
        <div className="mt-5 flex gap-2 border-t border-slate-800/80 pt-4">
          <div className="skeleton-shimmer h-8 flex-1 rounded-lg" />
          <div className="skeleton-shimmer h-8 w-20 rounded-lg" />
          <div className="skeleton-shimmer h-8 w-24 rounded-lg" />
        </div>
      </div>
    </div>
  )
}
