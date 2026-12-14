import Skeleton from "@/components/ui/Skeleton";

export default function ProductGridSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-busy="true" aria-label="Loading products">
      <Skeleton className="mx-auto h-9 w-56 rounded-full" />
      <Skeleton className="mx-auto mt-3 h-4 w-72 max-w-full rounded-full" />
      <div className="mt-10 lg:grid lg:grid-cols-[240px_1fr] lg:gap-10">
        <div className="hidden space-y-3 lg:block" aria-hidden>
          <Skeleton className="h-5 w-24" />
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-lg" />
          ))}
          <Skeleton className="mt-6 h-5 w-24" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-lg" />
          ))}
        </div>
        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <Skeleton className="h-10 w-40 rounded-full" />
            <Skeleton className="h-10 w-44 rounded-full" />
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-pink-100 bg-white">
                <Skeleton className="aspect-[6/7] w-full rounded-none" />
                <div className="space-y-2.5 p-4">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-3/5" />
                  <Skeleton className="mt-2 h-10 w-full rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
