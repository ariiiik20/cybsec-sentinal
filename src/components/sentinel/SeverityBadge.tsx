import type { Severity } from "@/lib/mock-data";

const styles: Record<Severity, string> = {
  Critical: "bg-destructive/15 text-destructive border-destructive/40",
  High: "bg-[color-mix(in_oklab,var(--warn)_18%,transparent)] text-[var(--warn)] border-[color-mix(in_oklab,var(--warn)_40%,transparent)]",
  Medium:
    "bg-[color-mix(in_oklab,var(--info)_15%,transparent)] text-[var(--info)] border-[color-mix(in_oklab,var(--info)_40%,transparent)]",
  Low: "bg-primary/10 text-primary border-primary/30",
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${styles[severity]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {severity}
    </span>
  );
}
