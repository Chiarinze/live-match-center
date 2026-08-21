"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ApiNetworkError, ApiNotFoundError, getMatchDetail } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import {
  MatchDetail,
  MatchEventPayload,
  ScoreUpdatePayload,
  StatsUpdatePayload,
  StatusChangePayload,
} from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import MatchTimeline from "@/components/MatchTimeline";
import MatchStats from "@/components/MatchStats";
import MatchChat from "@/components/MatchChat";
import ConnectionStatus from "@/components/ConnectionStatus";
import MatchDetailSkeleton from "@/components/skeletons/MatchDetailSkeleton";
import { useLiveMinute } from "@/lib/useLiveMinute";

type LoadError = "not-found" | "network" | "other" | null;

export default function MatchDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorKind, setErrorKind] = useState<LoadError>(null);

  // Initial load + refetch snapshot whenever the socket reconnects or the
  // browser regains connectivity, in case events were missed while offline.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await getMatchDetail(id);
        if (!cancelled) {
          setMatch(data);
          setErrorKind(null);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiNotFoundError) {
          setErrorKind("not-found");
        } else if (err instanceof ApiNetworkError) {
          setErrorKind("network");
        } else {
          setErrorKind("other");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    const socket = getSocket();
    socket.on("connect", load);
    window.addEventListener("online", load);

    return () => {
      cancelled = true;
      socket.off("connect", load);
      window.removeEventListener("online", load);
    };
  }, [id]);

  // Subscribe to this match's room for live updates; unsubscribe on leave.
  useEffect(() => {
    const socket = getSocket();

    const subscribe = () => socket.emit("subscribe_match", { matchId: id });

    const handleScoreUpdate = (payload: ScoreUpdatePayload) => {
      if (payload.matchId !== id) return;
      setMatch((prev) =>
        prev ? { ...prev, homeScore: payload.homeScore, awayScore: payload.awayScore } : prev
      );
    };

    const handleStatusChange = (payload: StatusChangePayload) => {
      if (payload.matchId !== id) return;
      setMatch((prev) =>
        prev ? { ...prev, status: payload.status, minute: payload.minute } : prev
      );
    };

    const handleMatchEvent = (payload: MatchEventPayload) => {
      if (payload.matchId !== id) return;
      setMatch((prev) => {
        if (!prev) return prev;
        if (prev.events.some((e) => e.id === payload.id)) return prev;
        return { ...prev, events: [...prev.events, payload] };
      });
    };

    const handleStatsUpdate = (payload: StatsUpdatePayload) => {
      if (payload.matchId !== id) return;
      setMatch((prev) => (prev ? { ...prev, statistics: payload.statistics } : prev));
    };

    subscribe();
    socket.on("connect", subscribe);
    socket.on("score_update", handleScoreUpdate);
    socket.on("status_change", handleStatusChange);
    socket.on("match_event", handleMatchEvent);
    socket.on("stats_update", handleStatsUpdate);

    return () => {
      socket.emit("unsubscribe_match", { matchId: id });
      socket.off("connect", subscribe);
      socket.off("score_update", handleScoreUpdate);
      socket.off("status_change", handleStatusChange);
      socket.off("match_event", handleMatchEvent);
      socket.off("stats_update", handleStatsUpdate);
    };
  }, [id]);

  const liveMinute = useLiveMinute(
    match?.status ?? "NOT_STARTED",
    match?.minute ?? 0
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <div className="mb-8 flex items-center justify-between">
        <Link
          href="/"
          className="font-mono text-xs uppercase tracking-wide text-turf-300 hover:text-turf-200"
        >
          ← All matches
        </Link>
        <ConnectionStatus />
      </div>

      {loading && <MatchDetailSkeleton />}

      {errorKind === "not-found" && !loading && (
        <div className="rounded-lg border border-pitch-700 bg-pitch-800/70 p-8 text-center">
          <p className="mb-1 font-display uppercase tracking-wide text-chalk-100">
            This match is no longer available
          </p>
          <p className="mb-4 text-sm text-chalk-500">
            It may have finished a while ago and been cleared from the backend.
          </p>
          <Link href="/" className="font-mono text-xs uppercase tracking-wide text-turf-300 hover:text-turf-200">
            ← Back to all matches
          </Link>
        </div>
      )}

      {errorKind === "network" && !loading && (
        <div className="rounded-lg border border-floodlight-500/30 bg-floodlight-500/10 p-6 text-center">
          <p className="mb-1 font-display uppercase tracking-wide text-floodlight-400">
            You&apos;re offline
          </p>
          <p className="text-sm text-chalk-300">
            We&apos;ll load this match automatically as soon as your connection is back.
          </p>
        </div>
      )}

      {errorKind === "other" && !loading && (
        <div className="rounded-lg border border-matchday-500/30 bg-matchday-500/10 p-4 text-sm text-chalk-100">
          Couldn&apos;t load this match. Please try again.
        </div>
      )}

      {match && (
        <>
          <section className="relative mb-10 overflow-hidden rounded-xl border border-pitch-700 bg-pitch-800/70 p-8 text-center">
            <div
              aria-hidden
              className="kickoff-ring pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 opacity-[0.06]"
            />
            <div className="relative mb-4 flex justify-center">
              <StatusBadge status={match.status} minute={liveMinute} />
            </div>
            <div className="relative flex items-center justify-center gap-6 sm:gap-10">
              <span className="flex-1 text-right font-display text-lg uppercase tracking-wide text-chalk-100 sm:text-2xl">
                {match.homeTeam.name}
              </span>
              <span className="tabular font-display text-4xl font-semibold text-chalk-100 sm:text-5xl">
                {match.homeScore}
                <span className="mx-2 text-chalk-500">–</span>
                {match.awayScore}
              </span>
              <span className="flex-1 text-left font-display text-lg uppercase tracking-wide text-chalk-100 sm:text-2xl">
                {match.awayTeam.name}
              </span>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            <section>
              <SectionHeading title="Timeline" />
              <MatchTimeline events={match.events} />
            </section>

            <section>
              <SectionHeading title="Statistics" />
              <div className="rounded-lg border border-pitch-700 bg-pitch-800/70 p-4">
                <MatchStats stats={match.statistics} />
              </div>
            </section>
          </div>

          <section className="mt-10">
            <SectionHeading title="Match Chat" />
            <MatchChat matchId={id} />
          </section>
        </>
      )}
    </main>
  );
}

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="kickoff-ring h-2 w-2 shrink-0 border-turf-400" />
      <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-chalk-500">
        {title}
      </h2>
      <div className="pitchline flex-1" />
    </div>
  );
}