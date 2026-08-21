export default function MatchCardSkeleton() {
  return (
    <div className="flex overflow-hidden rounded-lg border border-pitch-700 bg-pitch-800/70">
      <span className="w-1 shrink-0 animate-pulse bg-pitch-700" />
      <div className="flex-1 p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="h-5 w-20 animate-pulse rounded-full bg-pitch-700" />
          <span className="h-3 w-14 animate-pulse rounded bg-pitch-700" />
        </div>
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="h-4 w-28 animate-pulse rounded bg-pitch-700" />
            <span className="h-5 w-5 animate-pulse rounded bg-pitch-700" />
          </div>
          <div className="flex items-center justify-between">
            <span className="h-4 w-24 animate-pulse rounded bg-pitch-700" />
            <span className="h-5 w-5 animate-pulse rounded bg-pitch-700" />
          </div>
        </div>
      </div>
    </div>
  );
}