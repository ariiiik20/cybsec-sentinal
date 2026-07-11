import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ShieldAlert, ExternalLink, Loader2, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/sentinel/AppShell";
import { SeverityBadge } from "@/components/sentinel/SeverityBadge";
import { fetchCves } from "@/lib/api-client";
import { useState, useEffect } from "react";
import { CveItem } from "@/types";

export const Route = createFileRoute("/cve")({
  head: () => ({ meta: [{ title: "Vulnerability DB — Sentinel AI" }] }),
  component: CvePage,
});

function CvePage() {
  const [cves, setCves] = useState<CveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFetchedAt, setLastFetchedAt] = useState<string | null>(null);

  async function loadCves() {
    setLoading(true);
    setError(null);
    try {
      const [data, meta] = await Promise.all([
        fetchCves(),
        fetch("/api/cves/meta").then((r) => r.json()),
      ]);
      setCves(data);
      setLastFetchedAt(meta.lastFetchedAt ?? null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    setError(null);
    try {
      const res = await fetch("/api/cves/refresh", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setLastFetchedAt(data.lastFetchedAt ?? null);
        const fresh = await fetchCves();
        setCves(fresh);
      }
    } catch (err: any) {
      setError("Failed to refresh: " + err.message);
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadCves();
  }, []);

  const relativeTime = lastFetchedAt
    ? (() => {
      const diff = Math.round((Date.now() - new Date(lastFetchedAt).getTime()) / 1000);
      if (diff < 60) return `${diff}s ago`;
      if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
      return `${Math.floor(diff / 3600)}h ago`;
    })()
    : null;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
              Threat Intelligence
            </div>
            <h1 className="mt-1 text-2xl font-bold">Global vulnerability database</h1>
            <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
              Live feed from the{" "}
              <span className="text-primary font-medium">NVD (NIST)</span> — real CVEs published
              in the last 30 days, correlated against your dependency graph.
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground neon-glow disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              {refreshing ? "Fetching NVD…" : "Refresh from NVD"}
            </button>
            {relativeTime && (
              <span className="text-[10px] text-muted-foreground">
                Last fetched: {relativeTime}
              </span>
            )}
          </div>
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-8 justify-center">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading CVE feed from NVD…
          </div>
        )}

        {error && (
          <div className="glass rounded-xl p-4 text-sm text-red-400 border border-red-500/30">
            ⚠️ {error} — Is the backend running on port 5000?
          </div>
        )}

        <div className="grid gap-4">
          {cves.map((c, i) => (
            <motion.article
              key={c.id}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass rounded-xl p-5 hover:neon-glow transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="grid h-10 w-10 place-items-center rounded-md bg-card border border-border">
                    <ShieldAlert className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={c.severity} />
                      <span className="terminal text-xs text-primary">{c.id}</span>
                      <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                        {c.source} · {c.published}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold">{c.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground max-w-2xl">{c.summary}</p>
                  </div>
                </div>
                <a
                  href={`https://nvd.nist.gov/vuln/detail/${c.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 rounded-md border border-border bg-card/60 px-2 py-1 text-[11px] hover:neon-glow transition whitespace-nowrap"
                >
                  NVD Details <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </motion.article>
          ))}

          {!loading && cves.length === 0 && !error && (
            <div className="glass rounded-xl p-8 text-center text-sm text-muted-foreground">
              No CVEs cached yet. Click <strong>Refresh from NVD</strong> to fetch live data.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
