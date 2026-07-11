import { motion } from "framer-motion";

export function PostureGauge({
  value,
  label = "Security Posture",
}: {
  value: number;
  label?: string;
}) {
  const v = Math.max(0, Math.min(100, value));
  const r = 56;
  const c = 2 * Math.PI * r;
  const offset = c - (v / 100) * c;
  const color = v > 75 ? "var(--neon)" : v > 45 ? "var(--warn)" : "var(--critical)";

  return (
    <div className="relative grid place-items-center">
      <svg width="160" height="160" viewBox="0 0 160 160" className="-rotate-90">
        <circle cx="80" cy="80" r={r} stroke="var(--border)" strokeWidth="10" fill="none" />
        <motion.circle
          cx="80"
          cy="80"
          r={r}
          stroke={color}
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="text-3xl font-bold" style={{ color }}>
            {v}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
        </div>
      </div>
    </div>
  );
}
