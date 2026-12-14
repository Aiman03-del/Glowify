import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6" aria-busy="true" aria-label="Loading product">
      <Skeleton className="h-4 w-64 max-w-full rounded-full" />
      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <Skeleton className="aspect-[6/7] w-full rounded-3xl sm:aspect-square" />
          <div className="mt-3 flex gap-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-20 rounded-2xl" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-3 w-24 rounded-full" />
          <Skeleton className="h-10 w-4/5 rounded-full" />
          <Skeleton className="h-4 w-48 rounded-full" />
          <Skeleton className="h-4 w-full rounded-full" />
          <Skeleton className="h-4 w-3/4 rounded-full" />
          <Skeleton className="h-9 w-36 rounded-full" />
          <Skeleton className="h-4 w-40 rounded-full" />
          <div className="flex gap-2 pt-2">
            <Skeleton className="h-11 w-24 rounded-full" />
            <Skeleton className="h-11 w-24 rounded-full" />
            <Skeleton className="h-11 w-24 rounded-full" />
          </div>
          <div className="flex gap-3 pt-3">
            <Skeleton className="h-13 flex-1 rounded-full py-3.5" />
            <Skeleton className="h-13 flex-1 rounded-full py-3.5" />
          </div>
          <Skeleton className="h-32 w-full rounded-3xl" />
        </div>
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-44 w-full rounded-3xl" />
        ))}
      </div>
    </main>
  );
}
