export default function KickoffRing({ size = 56 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className="motion-safe:animate-[spin_1.6s_linear_infinite]"
      role="status"
      aria-label="Loading"
    >
      {/* Static outer ring — the pitch marking at rest. */}
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke="rgba(199,211,201,0.15)"
        strokeWidth="3"
      />
      {/* Rotating arc — the floodlight coming up to speed. */}
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke="#FFC352"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="52 212"
      />
      {/* Center spot. */}
      <circle cx="50" cy="50" r="4" fill="#34A65A" />
    </svg>
  );
}