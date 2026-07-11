import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Filter, Search, ShieldCheck, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/sentinel/AppShell";
import { SeverityBadge } from "@/components/sentinel/SeverityBadge";
import { Severity, Vulnerability } from "@/types";
import { fetchVulnerabilities, patchVulnerability } from "@/lib/api-client";

export const Route = createFileRoute("/vulnerabilities")({
  head: () => ({ meta: [{ title: "Vulnerability Report — Sentinel AI" }] }),
  component: Vulns,
});

const SEVS: Severity[] = ["Critical", "High", "Medium", "Low"];

function Vulns() {
  const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>([]);
  const [filters, setFilters] = useState<Set<Severity>>(new Set(SEVS));
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    fetchVulnerabilities({
      q,
      severity: Array.from(filters),
    })
      .then(setVulnerabilities)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [filters, q]);

  const handlePatch = async (id: string) => {
    try {
      const res = await patchVulnerability(id);
      if (res.success) {
        // Reload list to display updated status
        loadData();
      }
    } catch (e) {
      console.error("Failed to patch vulnerability:", e);
    }
  };

  // Risk heatmap matrix (5x5, exploitability x impact)
  const matrix = Array.from({ length: 5 }, (_, r) =>
    Array.from(
      { length: 5 },
      (_, c) =>
        vulnerabilities.filter(
          (v) => Math.ceil(v.exploitability / 2) === c + 1 && Math.ceil(v.impact / 2) === 5 - r,
        ).length,
    ),
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
            Findings
          </div>
          <h1 className="mt-1 text-2xl font-bold">Vulnerability report</h1>
        </div>

        {/* Heatmap */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="glass rounded-xl p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Risk heatmap</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest">
                Impact ↑ · Exploitability →
              </div>
            </div>
            <div className="mt-4 grid grid-cols-5 gap-1">
              {matrix.flat().map((n, i) => {
                const intensity = Math.min(1, n / 3);
                const isCrit = i < 5; // top row high-impact
                const color =
                  n === 0
                    ? "color-mix(in oklab, var(--card) 80%, transparent)"
                    : isCrit && n >= 2
                      ? `color-mix(in oklab, var(--critical) ${30 + intensity * 50}%, transparent)`
                      : `color-mix(in oklab, var(--neon) ${20 + intensity * 50}%, transparent)`;
                return (
                  <div
                    key={i}
                    className="aspect-square rounded-md grid place-items-center text-xs font-semibold border border-border"
                    style={{ background: color }}
                  >
                    {n > 0 && n}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass rounded-xl p-5">
            <div className="text-sm font-semibold">By severity</div>
            <div className="mt-4 space-y-3">
              {SEVS.map((s) => {
                const n = vulnerabilities.filter((v) => v.severity === s).length;
                const total = vulnerabilities.length || 1;
                const pct = (n / total) * 100;
                return (
                  <div key={s}>
                    <div className="flex items-center justify-between text-xs">
                      <SeverityBadge severity={s} />
                      <span className="text-muted-foreground">{n}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-muted overflow-hidden">
                      <motion.div
                        initial={false}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8 }}
                        className="h-full"
                        style={{
                          background:
                            s === "Critical"
                              ? "var(--critical)"
                              : s === "High"
                                ? "var(--warn)"
                                : s === "Medium"
                                  ? "var(--info)"
                                  : "var(--neon)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Filters + table */}
        <div className="glass rounded-xl">
          <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Filter by title, CVE, file…"
                className="w-full rounded-md border border-border bg-input/40 pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Filter className="h-3.5 w-3.5" />
              Severity:
            </div>
            {SEVS.map((s) => {
              const active = filters.has(s);
              return (
                <button
                  key={s}
                  onClick={() => {
                    const next = new Set(filters);
                    if (active) next.delete(s);
                    else next.add(s);
                    setFilters(next);
                  }}
                  className={`transition ${active ? "opacity-100" : "opacity-40 grayscale"}`}
                >
                  <SeverityBadge severity={s} />
                </button>
              );
            })}
            <div className="ml-auto text-xs text-muted-foreground">{vulnerabilities.length} findings</div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-[10px] uppercase tracking-widest text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="px-5 py-2 text-left">Severity</th>
                  <th className="px-5 py-2 text-left">CVE</th>
                  <th className="px-5 py-2 text-left">Title</th>
                  <th className="px-5 py-2 text-left">Location</th>
                  <th className="px-5 py-2 text-left">CVSS</th>
                  <th className="px-5 py-2 text-left">Status</th>
                  <th className="px-5 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {vulnerabilities.map((v, i) => (
                  <motion.tr
                    key={v.id}
                    initial={false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-border/60 hover:bg-card/40"
                  >
                    <td className="px-5 py-3">
                      <SeverityBadge severity={v.severity} />
                    </td>
                    <td className="px-5 py-3 terminal text-xs text-primary">{v.cve}</td>
                    <td className="px-5 py-3">{v.title}</td>
                    <td className="px-5 py-3 terminal text-xs text-muted-foreground">
                      {v.file}:{v.line}
                    </td>
                    <td className="px-5 py-3 text-xs">{v.cvss}</td>
                    <td className="px-5 py-3 text-xs">
                      <span
                        className={`rounded-full px-2 py-0.5 ${v.status === "Patched" ? "bg-primary/15 text-primary" : v.status === "Triaging" ? "bg-[var(--warn)]/15 text-[var(--warn)]" : "bg-muted text-muted-foreground"}`}
                      >
                        {v.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      {v.status !== "Patched" && (
                        <button
                          onClick={() => handlePatch(v.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-border bg-card/60 px-2 py-1 text-[11px] hover:neon-glow transition"
                        >
                          <ShieldCheck className="h-3 w-3" /> Patch
                          <ExternalLink className="h-3 w-3 opacity-60" />
                        </button>
                      )}
                    </td>
                  </motion.tr>
                ))}
                {vulnerabilities.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-12 text-center text-sm text-muted-foreground"
                    >
                      {loading ? "Searching report..." : "No findings match your filters."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
