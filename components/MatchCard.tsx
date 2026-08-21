"use client";

import Link from "next/link";
import { Match } from "@/lib/types";
import StatusBadge from "./StatusBadge";
import { useLiveMinute } from "@/lib/useLiveMinute";

export default function MatchCard({ match }: { match: Match }) {
  const isLive = ["FIRST_HALF", "HALF_TIME", "SECOND_HALF"].includes(
    match.status
  );
  const isFinished = match.status === "FULL_TIME";
  const liveMinute = useLiveMinute(match.status, match.minute);

  const railColor = isLive
    ? "bg-floodlight-400"
    : isFinished
    ? "bg-chalk-500/40"
    : "bg-turf-400";

  return (
    <Link
      href={`/match/${match.id}`}
      className={`group relative flex overflow-hidden rounded-lg border bg-pitch-800/70 shadow-sm transition hover:border-chalk-300/30 hover:bg-pitch-800 ${
        isLive ? "border-floodlight-500/25" : "border-pitch-700"
      }`}
    >
      <span className={`w-1 shrink-0 ${railColor}`} />
      <div className="flex-1 p-4">
        <div className="mb-3 flex items-center justify-between">
          <StatusBadge status={match.status} minute={liveMinute} />
          <span className="font-mono text-[11px] text-chalk-500">
            {new Date(match.startTime).toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-display text-base uppercase tracking-wide text-chalk-100">
              {match.homeTeam.name}
            </span>
            <span className="tabular font-display text-xl font-semibold text-chalk-100">
              {match.status === "NOT_STARTED" ? "–" : match.homeScore}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-display text-base uppercase tracking-wide text-chalk-100">
              {match.awayTeam.name}
            </span>
            <span className="tabular font-display text-xl font-semibold text-chalk-100">
              {match.status === "NOT_STARTED" ? "–" : match.awayScore}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}