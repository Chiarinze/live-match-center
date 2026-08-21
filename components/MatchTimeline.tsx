import { MatchEvent } from "@/lib/types";

const ICONS: Record<MatchEvent["type"], string> = {
  GOAL: "⚽",
  YELLOW_CARD: "🟨",
  RED_CARD: "🟥",
  SUBSTITUTION: "🔄",
  FOUL: "⚠️",
  SHOT: "🎯",
};

export default function MatchTimeline({ events }: { events: MatchEvent[] }) {
  const sorted = [...events].sort((a, b) => b.minute - a.minute);

  if (sorted.length === 0) {
    return <p className="text-sm text-chalk-500">No events yet.</p>;
  }

  return (
    <ol className="space-y-2">
      {sorted.map((event) => (
        <li
          key={event.id}
          className="flex items-start gap-3 rounded-lg border border-pitch-700 bg-pitch-800/70 p-3"
        >
          <span className="tabular w-10 shrink-0 text-right font-mono text-xs font-medium text-turf-300">
            {event.minute}&apos;
          </span>
          <span className="text-lg leading-none">{ICONS[event.type]}</span>
          <div className="min-w-0">
            <p className="text-sm text-chalk-100">{event.description}</p>
            {event.assistPlayer && (
              <p className="mt-0.5 font-mono text-[11px] text-chalk-500">
                Assist: {event.assistPlayer}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}