import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ShieldAlert, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/sentinel/AppShell";
import { SeverityBadge } from "@/components/sentinel/SeverityBadge";
import { cveFeed } from "@/lib/mock-data";

export const Route = createFileRoute("/cve")({
  head: () => ({ meta: [{ title: "Vulnerability DB — Sentinel AI" }] }),
  component: CvePage,
});

function CvePage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Threat Intelligence</div>
          <h1 className="mt-1 text-2xl font-bold">Global vulnerability database</h1>
          <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
            Live feed correlating NVD, GitHub Advisories, and Tavily threat intel against your dependency graph.
          </p>
        </div>

        <div className="grid gap-4">
          {cveFeed.map((c, i) => (
            <motion.article
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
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
                <button className="flex items-center gap-1 rounded-md border border-border bg-card/60 px-2 py-1 text-[11px] hover:neon-glow transition">
                  Details <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
