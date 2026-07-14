export function SkeletonCard({ className = "h-24" }) {
  return <div className={`skeleton w-full ${className}`} />;
}

export default function PageSkeleton() {
  return (
    <div className="space-y-4 py-2" aria-busy="true" aria-label="Loading">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
      <SkeletonCard className="h-64" />
      <SkeletonCard className="h-40" />
    </div>
  );
}
