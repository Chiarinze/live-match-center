"use client";

import { useConnectionStatus } from "@/lib/useConnectionStatus";

const CONFIG: Record<
  string,
  { label: string; dot: string; ring: string; text: string }
> = {
  connected: {
    label: "Live",
    dot: "bg-turf-400",
    ring: "border-turf-400/50",
    text: "text-turf-300",
  },
  connecting: {
    label: "Connecting",
    dot: "bg-floodlight-400 animate-pulse",
    ring: "border-floodlight-400/50",
    text: "text-floodlight-400",
  },
  reconnecting: {
    label: "Reconnecting",
    dot: "bg-floodlight-400 animate-pulse",
    ring: "border-floodlight-400/50",
    text: "text-floodlight-400",
  },
  disconnected: {
    label: "Offline",
    dot: "bg-matchday-500",
    ring: "border-matchday-500/50",
    text: "text-matchday-500",
  },
};

export default function ConnectionStatus() {
  const status = useConnectionStatus();
  const cfg = CONFIG[status];

  return (
    <div
      className={`flex items-center gap-2 rounded-full border bg-pitch-900/60 px-3 py-1.5 font-mono text-xs uppercase tracking-wide ${cfg.ring}`}
    >
      <span className="kickoff-ring relative flex h-3 w-3 items-center justify-center border-current">
        <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      </span>
      <span className={cfg.text}>{cfg.label}</span>
    </div>
  );
}