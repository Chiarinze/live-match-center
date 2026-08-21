import KickoffRing from "@/components/KickoffRing";

function Bar({ className = "" }: { className?: string }) {
  return <span className={`animate-pulse rounded bg-pitch-700 ${className}`} />;
}

export default function MatchDetailSkeleton() {
  return (
    <div>
      <section className="relative mb-10 overflow-hidden rounded-xl border border-pitch-700 bg-pitch-800/70 p-8 text-center">
        <div className="mb-5 flex justify-center">
          <KickoffRing size={48} />
        </div>
        <div className="mb-4 flex justify-center">
          <Bar className="h-5 w-24 rounded-full" />
        </div>
        <div className="flex items-center justify-center gap-6 sm:gap-10">
          <Bar className="h-6 w-28" />
          <Bar className="h-10 w-20" />
          <Bar className="h-6 w-28" />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <section>
          <div className="mb-4 h-3 w-24 animate-pulse rounded bg-pitch-700" />
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg border border-pitch-700 bg-pitch-800/70 p-3"
              >
                <Bar className="h-3 w-6" />
                <Bar className="h-4 flex-1" />
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-4 h-3 w-24 animate-pulse rounded bg-pitch-700" />
          <div className="space-y-4 rounded-lg border border-pitch-700 bg-pitch-800/70 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i}>
                <div className="mb-1.5 flex items-center justify-between">
                  <Bar className="h-3 w-6" />
                  <Bar className="h-3 w-20" />
                  <Bar className="h-3 w-6" />
                </div>
                <Bar className="h-1.5 w-full" />
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-10">
        <div className="mb-4 h-3 w-24 animate-pulse rounded bg-pitch-700" />
        <div className="h-[28rem] animate-pulse rounded-lg border border-pitch-700 bg-pitch-800/70" />
      </section>
    </div>
  );
}