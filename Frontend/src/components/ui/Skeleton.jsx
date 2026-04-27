export function Skeleton({ className = "" }) {
  return <div className={`bg-surface-elevated animate-pulse rounded-lg ${className}`} />;
}
export function SkeletonCard() {
  return (
    <div className="card p-5 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="w-10 h-10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-2 w-48" />
        </div>
      </div>
      <Skeleton className="h-2 w-full" />
    </div>
  );
}
