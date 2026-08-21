import { MatchStatistics } from "@/lib/types";

const ROWS: { key: keyof MatchStatistics; label: string; suffix?: string }[] = [
  { key: "possession", label: "Possession", suffix: "%" },
  { key: "shots", label: "Shots" },
  { key: "shotsOnTarget", label: "Shots on Target" },
  { key: "corners", label: "Corners" },
  { key: "fouls", label: "Fouls" },
  { key: "yellowCards", label: "Yellow Cards" },
  { key: "redCards", label: "Red Cards" },
];

export default function MatchStats({ stats }: { stats: MatchStatistics }) {
  return (
    <div className="space-y-4">
      {ROWS.map(({ key, label, suffix = "" }) => {
        const { home, away } = stats[key];
        const total = home + away || 1;
        const homePct = (home / total) * 100;

        return (
          <div key={key}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="tabular font-mono font-medium text-chalk-100">
                {home}
                {suffix}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wide text-chalk-500">
                {label}
              </span>
              <span className="tabular font-mono font-medium text-chalk-100">
                {away}
                {suffix}
              </span>
            </div>
            <div className="flex h-1.5 overflow-hidden rounded-full bg-pitch-700">
              <div className="bg-turf-400" style={{ width: `${homePct}%` }} />
              <div
                className="bg-floodlight-400"
                style={{ width: `${100 - homePct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}