"use client";

import { useEffect, useRef, useState } from "react";
import { MatchStatus } from "./types";

const TICKING_STATUSES: MatchStatus[] = ["FIRST_HALF", "SECOND_HALF"];

/**
 * The backend only pushes a new `minute` on status_change events (start of
 * 2nd half, half-time, full-time), there's no per-second "tick" event. But
 * per the assessment notes, 1 real second = 1 match minute while a half is
 * in progress. So we tick the displayed minute up locally once a second
 * while the match is live, and re-sync to whatever the server last told us
 * whenever a fresh value comes in (new serverMinute/status), which corrects
 * any drift automatically.
 */
export function useLiveMinute(
  status: MatchStatus,
  serverMinute: number
): number {
  const [displayMinute, setDisplayMinute] = useState(serverMinute);
  const lastServerMinuteRef = useRef(serverMinute);

  // Re-sync to the authoritative value whenever the server gives us one.
  useEffect(() => {
    setDisplayMinute(serverMinute);
    lastServerMinuteRef.current = serverMinute;
  }, [serverMinute, status]);

  // Tick locally, once a second, only while a half is actually in progress.
  useEffect(() => {
    if (!TICKING_STATUSES.includes(status)) return;

    const interval = setInterval(() => {
      setDisplayMinute((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [status]);

  return displayMinute;
}