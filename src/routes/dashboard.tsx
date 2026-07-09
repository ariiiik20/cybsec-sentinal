import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Activity, AlertTriangle, GitBranch, ShieldCheck, Zap, ArrowUpRight } from "lucide-react";
import { AppShell } from "@/components/sentinel/AppShell";
import { PostureGauge } from "@/components/sentinel/PostureGauge";
import { SeverityBadge } from "@/components/sentinel/SeverityBadge";
import { vulnerabilities, projects, generateAnomalySeries } from "@/lib/mock-data";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Sentinel AI" }] }),
  component: Dashboard,
});

function Dashboard() {
  const series = generateAnomalySeries(40);
  const stats = [
    { label: "Open Critical", value: vulnerabilities.filter(v => v.severity === "Critical" && v.status !== "Patched").length, icon: AlertTriangle, color: "var(--critical)" },
    { label: "Repos monitored", value: projects.length, icon: GitBranch, color: "var(--neon)" },
    { label: "Patches shipped (7d)", value: 47, icon: ShieldCheck, color: "var(--neon-soft)" },
    { label: "Anomaly alerts", value: 8, icon: Activity, color: "var(--info)" },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Command Center</div>
            <h1 className="mt-1 text-2xl font-bold">Operations dashboard</h1>
          </div>
          <Link to="/projects" className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground neon-glow">
            <Zap className="h-3.5 w-3.5" /> New scan
          </Link>
        </div>

        {/* Stat tiles */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="glass rounded-xl p-4"
            >
              <div className="flex items-center justify-between">
                <s.icon className="h-4 w-4" style={{ color: s.color }} />
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <div className="mt-3 text-3xl font-bold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{s.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Anomaly chart */}
          <div className="glass rounded-xl p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Network anomaly score</div>
                <div className="text-xs text-muted-foreground">Isolation Forest · last 40 min</div>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse" /> live
              </div>
            </div>
            <div className="mt-4 h-56">
              <ResponsiveContainer>
                <AreaChart data={series}>
                  <defs>
                    <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="var(--neon)" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="var(--neon)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="t" stroke="var(--muted-foreground)" fontSize={10} interval={6} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={10} />
                  <Tooltip
                    contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: "var(--muted-foreground)" }}
                  />
                  <Area type="monotone" dataKey="score" stroke="var(--neon)" fill="url(#g)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Posture gauge */}
          <div className="glass rounded-xl p-5 grid place-items-center text-center">
            <div>
              <PostureGauge value={72} />
              <div className="mt-3 text-xs text-muted-foreground">Up 4 pts since last scan</div>
              <Link to="/vulnerabilities" className="mt-3 inline-flex text-xs text-primary hover:underline">
                Review vulnerabilities →
              </Link>
            </div>
          </div>
        </div>

        {/* Recent vulns */}
        <div className="glass rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Recent findings</div>
            <Link to="/vulnerabilities" className="text-xs text-primary hover:underline">All findings →</Link>
          </div>
          <div className="mt-4 divide-y divide-border">
            {vulnerabilities.slice(0, 5).map((v) => (
              <div key={v.id} className="flex items-center gap-4 py-3 text-sm">
                <SeverityBadge severity={v.severity} />
                <div className="flex-1 min-w-0">
                  <div className="truncate font-medium">{v.title}</div>
                  <div className="truncate text-xs text-muted-foreground terminal">{v.file}:{v.line}</div>
                </div>
                <div className="text-xs text-muted-foreground">CVSS {v.cvss}</div>
                <div className="text-xs text-muted-foreground">{v.cve}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
