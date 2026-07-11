"use client";

import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { AlertTriangle, Activity, X } from "lucide-react";
import { AppShell } from "@/components/sentinel/AppShell";
import { fetchNetworkStats, connectWebSocket, NetworkStats } from "@/lib/api-client";

export const Route = createFileRoute("/network")({
  head: () => ({ meta: [{ title: "Network Monitor — Sentinel AI" }] }),
  component: NetworkPage,
});

interface TelemetryPoint {
  t: string;
  score: number;
  threshold: number;
}

function NetworkPage() {
  const [data, setData] = useState<TelemetryPoint[]>([]);
  const [alert, setAlert] = useState<{ score: number; t: string } | null>(null);
  const [stats, setStats] = useState<NetworkStats>({ packetsSec: 12408, uniqueSources: 872, blocked: 47 });

  useEffect(() => {
    // Generate initial timeline
    const base = Date.now() - 50 * 60_000;
    const initialData = Array.from({ length: 50 }, (_, i) => ({
      t: new Date(base + i * 60_000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      score: +(0.15 + Math.random() * 0.15).toFixed(3),
      threshold: 0.55,
    }));
    setData(initialData);

    // Initial stats fetch
    fetchNetworkStats().then(setStats).catch(console.error);

    // Connect WebSocket telemetry stream
    const ws = connectWebSocket((msg) => {
      setData((prev) => {
        const next = [...prev, { t: msg.time, score: msg.score, threshold: 0.55 }];
        if (next.length > 50) {
          next.shift();
        }
        return next;
      });

      if (msg.isAnomaly) {
        setAlert({ score: msg.score, t: msg.time });
        // Retrieve fresh stats on anomaly events
        fetchNetworkStats().then(setStats).catch(console.error);
      }
    });

    // Periodically fetch stats
    const statsInterval = setInterval(() => {
      fetchNetworkStats().then(setStats).catch(console.error);
    }, 5000);

    return () => {
      ws.close();
      clearInterval(statsInterval);
    };
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
              Real-time Telemetry
            </div>
            <h1 className="mt-1 text-2xl font-bold">Network anomaly monitor</h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Activity className="h-3.5 w-3.5 text-primary" /> Isolation Forest · streaming
          </div>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="text-sm font-semibold">Anomaly score · live</div>
          <div className="mt-2 text-xs text-muted-foreground">
            Threshold 0.55 — spikes trigger Critical Alerts.
          </div>
          <div className="mt-4 h-80">
            <ResponsiveContainer>
              <LineChart data={data}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="t" stroke="var(--muted-foreground)" fontSize={10} interval={8} />
                <YAxis stroke="var(--muted-foreground)" fontSize={10} domain={[0, 1]} />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <ReferenceLine
                  y={0.55}
                  stroke="var(--critical)"
                  strokeDasharray="4 4"
                  label={{
                    value: "threshold",
                    fill: "var(--critical)",
                    fontSize: 10,
                    position: "right",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="var(--neon)"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: "Packets / sec", value: stats.packetsSec.toLocaleString(), delta: "+3.2%" },
            { label: "Unique sources", value: stats.uniqueSources.toString(), delta: "+1.1%" },
            { label: "Blocked (1h)", value: stats.blocked.toString(), delta: "-12%" },
          ].map((s) => (
            <div key={s.label} className="glass rounded-xl p-4">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                {s.label}
              </div>
              <div className="mt-1 text-2xl font-bold neon-text">{s.value}</div>
              <div className="text-[11px] text-muted-foreground">{s.delta} vs last hour</div>
            </div>
          ))}
        </div>
      </div>

      {/* Critical alert modal */}
      <AnimatePresence>
        {alert && (
          <motion.div
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setAlert(null)}
          >
            <motion.div
              initial={false}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-xl border border-destructive/60 bg-card p-6"
              style={{
                boxShadow: "0 0 40px color-mix(in oklab, var(--critical) 40%, transparent)",
              }}
            >
              <button
                onClick={() => setAlert(null)}
                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-md bg-destructive/20">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-destructive">
                    Critical Alert
                  </div>
                  <div className="mt-1 text-lg font-semibold">Anomaly threshold exceeded</div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    Score <span className="terminal text-destructive">{alert.score}</span> at{" "}
                    {alert.t}. Sentinel has isolated affected sessions and notified the on-call
                    rotation.
                  </div>
                </div>
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  onClick={() => setAlert(null)}
                  className="rounded-md border border-border px-3 py-1.5 text-xs hover:bg-card"
                >
                  Dismiss
                </button>
                <button
                  onClick={() => setAlert(null)}
                  className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground neon-glow"
                >
                  Investigate
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
