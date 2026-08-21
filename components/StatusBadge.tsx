import { MatchStatus } from "@/lib/types";

const LIVE_STATUSES: MatchStatus[] = ["FIRST_HALF", "HALF_TIME", "SECOND_HALF"];

function label(status: MatchStatus, minute: number): string {
  switch (status) {
    case "NOT_STARTED":
      return "Upcoming";
    case "FIRST_HALF":
      return `1ST · ${minute}'`;
    case "HALF_TIME":
      return "Half-Time";
    case "SECOND_HALF":
      return `2ND · ${minute}'`;
    case "FULL_TIME":
      return "Full-Time";
  }
}

export default function StatusBadge({
  status,
  minute,
}: {
  status: MatchStatus;
  minute: number;
}) {
  const isLive = LIVE_STATUSES.includes(status);
  const isFinished = status === "FULL_TIME";

  const classes = isLive
    ? "border-floodlight-500/40 bg-floodlight-500/10 text-floodlight-400"
    : isFinished
    ? "border-chalk-500/30 bg-chalk-500/5 text-chalk-500"
    : "border-turf-400/30 bg-turf-400/5 text-turf-300";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-xs uppercase tracking-wide ${classes}`}
    >
      {isLive && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-floodlight-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-floodlight-400" />
        </span>
      )}
      {label(status, minute)}
    </span>
  );
}