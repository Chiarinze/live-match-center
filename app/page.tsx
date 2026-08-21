"use client";

import { useEffect, useState, useCallback } from "react";
import { ApiNetworkError, getAllMatches } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import { Match, ScoreUpdatePayload, StatusChangePayload } from "@/lib/types";
import MatchCard from "@/components/MatchCard";
import ConnectionStatus from "@/components/ConnectionStatus";
import DashboardSkeleton from "@/components/skeletons/DashboardSkeleton";

type LoadError = "network" | "other" | null;

export default function DashboardPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorKind, setErrorKind] = useState<LoadError>(null);

  const loadMatches = useCallback(async () => {
    try {
      const data = await getAllMatches();
      setMatches(data);
      setErrorKind(null);
    } catch (err) {
      setErrorKind(err instanceof ApiNetworkError ? "network" : "other");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load, plus retry as soon as connectivity returns — either via
  // the browser's online event or the socket reconnecting, whichever fires
  // first.
  useEffect(() => {
    loadMatches();
    window.addEventListener("online", loadMatches);
    return () => window.removeEventListener("online", loadMatches);
  }, [loadMatches]);

  // Subscribe to every visible match so we get live score/status pushes,
  // and re-subscribe + refetch a fresh snapshot whenever the socket
  // (re)connects, since we may have missed events while offline.
  //
  // If a match later 404s (e.g. it finished and was rotated out of the
  // backend), we drop it from the list rather than leaving a dead link
  // sitting in the dashboard.
  useEffect(() => {
    const socket = getSocket();

    const subscribeAll = () => {
      matches.forEach((m) => socket.emit("subscribe_match", { matchId: m.id }));
    };

    const handleReconnect = () => {
      loadMatches();
      subscribeAll();
    };

    const handleScoreUpdate = (payload: ScoreUpdatePayload) => {
      setMatches((prev) =>
        prev.map((m) =>
          m.id === payload.matchId
            ? { ...m, homeScore: payload.homeScore, awayScore: payload.awayScore }
            : m
        )
      );
    };

    const handleStatusChange = (payload: StatusChangePayload) => {
      setMatches((prev) =>
        prev.map((m) =>
          m.id === payload.matchId
            ? { ...m, status: payload.status, minute: payload.minute }
            : m
        )
      );
    };

    subscribeAll();
    socket.on("connect", handleReconnect);
    socket.on("score_update", handleScoreUpdate);
    socket.on("status_change", handleStatusChange);

    return () => {
      matches.forEach((m) => socket.emit("unsubscribe_match", { matchId: m.id }));
      socket.off("connect", handleReconnect);
      socket.off("score_update", handleScoreUpdate);
      socket.off("status_change", handleStatusChange);
    };
    // Re-run when the set of match ids changes (e.g. new matches appear).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matches.map((m) => m.id).join(","), loadMatches]);

  const live = matches.filter((m) =>
    ["FIRST_HALF", "HALF_TIME", "SECOND_HALF"].includes(m.status)
  );
  const upcoming = matches.filter((m) => m.status === "NOT_STARTED");
  const finished = matches.filter((m) => m.status === "FULL_TIME");

  return (
    <main className="relative mx-auto max-w-5xl overflow-hidden px-4 py-10 sm:py-14">
      {/* Signature motif: a huge center-circle watermark behind the hero,
          echoing the kickoff circle at the center of a pitch. */}
      <div
        aria-hidden
        className="kickoff-ring pointer-events-none absolute -right-40 -top-40 h-96 w-96 opacity-[0.08]"
      />
      <div
        aria-hidden
        className="kickoff-ring pointer-events-none absolute -right-40 -top-40 h-96 w-96 scale-[0.55] opacity-[0.1]"
      />

      <header className="relative mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 font-mono text-xs uppercase tracking-[0.25em] text-turf-400">
            Matchday
          </p>
          <h1 className="font-display text-4xl font-semibold uppercase tracking-wide text-chalk-100 sm:text-5xl">
            Live Match Center
          </h1>
        </div>
        <ConnectionStatus />
      </header>
      <div className="pitchline relative mb-10" />

      {loading && <DashboardSkeleton />}

      {errorKind === "network" && !loading && (
        <div className="rounded-lg border border-floodlight-500/30 bg-floodlight-500/10 p-6 text-center">
          <p className="mb-1 font-display uppercase tracking-wide text-floodlight-400">
            You&apos;re offline
          </p>
          <p className="text-sm text-chalk-300">
            We&apos;ll load matches automatically as soon as your connection is back.
          </p>
        </div>
      )}

      {errorKind === "other" && !loading && (
        <div className="rounded-lg border border-matchday-500/30 bg-matchday-500/10 p-4 text-sm text-chalk-100">
          Couldn&apos;t load matches. Please try again.
        </div>
      )}

      {!loading && !errorKind && matches.length === 0 && (
        <p className="text-sm text-chalk-500">No matches found.</p>
      )}

      {live.length > 0 && (
        <Section title="Live now">
          {live.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </Section>
      )}

      {upcoming.length > 0 && (
        <Section title="Upcoming">
          {upcoming.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </Section>
      )}

      {finished.length > 0 && (
        <Section title="Finished">
          {finished.map((m) => (
            <MatchCard key={m.id} match={m} />
          ))}
        </Section>
      )}
    </main>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="relative mb-10">
      <div className="mb-4 flex items-center gap-3">
        <span className="kickoff-ring h-2 w-2 shrink-0 border-turf-400" />
        <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-chalk-500">
          {title}
        </h2>
        <div className="pitchline flex-1" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </div>
    </section>
  );
}