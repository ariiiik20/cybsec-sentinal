import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GitBranch, Github, Play, CheckCircle2, Loader2 } from "lucide-react";
import { AppShell } from "@/components/sentinel/AppShell";
import { projects } from "@/lib/mock-data";

export const Route = createFileRoute("/projects")({
  head: () => ({ meta: [{ title: "Projects — Sentinel AI" }] }),
  component: Projects,
});

const cloneScript = [
  "$ sentinel ingest --repo https://github.com/acme/payments-core",
  ">> resolving remote refs…",
  ">> negotiating capabilities (multi_ack_detailed, side-band-64k)",
  ">> Counting objects: 18,422, done.",
  ">> Compressing objects:  100% (4,201/4,201), done.",
  ">> Receiving objects:    100% (18,422/18,422), 42.7 MiB | 18.4 MiB/s",
  ">> Resolving deltas:     100% (12,938/12,938), done.",
  "✓ clone complete · checked out main @ a91f4c2",
  "→ booting Scanner Agent…",
  "→ booting Intel Agent…",
  "→ booting Exploit Analyst…",
  "→ booting Fix Agent…",
  "✓ ingestion ready · 1,204 files indexed",
];

function Projects() {
  const [url, setUrl] = useState("https://github.com/acme/payments-core");
  const [running, setRunning] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!running) return;
    setLines([]);
    let i = 0;
    const id = setInterval(() => {
      setLines((l) => [...l, cloneScript[i]]);
      i++;
      if (i >= cloneScript.length) {
        clearInterval(id);
        setRunning(false);
      }
    }, 320);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Ingestion</div>
          <h1 className="mt-1 text-2xl font-bold">Projects & repositories</h1>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Import card */}
          <div className="glass rounded-xl p-5 lg:col-span-2">
            <div className="flex items-center gap-2">
              <Github className="h-4 w-4 text-primary" />
              <div className="text-sm font-semibold">Import repository</div>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Paste a GitHub or GitLab URL. Sentinel will clone via GitPython and boot the agent crew.
            </p>
            <div className="mt-4 space-y-3">
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/org/repo"
                className="w-full rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 terminal"
              />
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setRunning(true)}
                disabled={running}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground neon-glow disabled:opacity-60"
              >
                {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                {running ? "Cloning…" : "Begin ingestion"}
              </motion.button>
            </div>
          </div>

          {/* Terminal */}
          <div className="lg:col-span-3 relative overflow-hidden rounded-xl border border-border bg-[#020403] scanline">
            <div className="flex items-center gap-2 border-b border-border bg-card/50 px-4 py-2">
              <span className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--warn)]/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-primary/70" />
              <span className="ml-3 text-[10px] uppercase tracking-widest text-muted-foreground">sentinel · clone session</span>
            </div>
            <div ref={ref} className="terminal h-72 overflow-auto p-4 text-xs leading-6">
              {lines.length === 0 && (
                <div className="text-muted-foreground">// awaiting ingestion command…</div>
              )}
              {lines.map((l, i) => (
                <div
                  key={i}
                  className={
                    l.startsWith("✓")
                      ? "text-primary"
                      : l.startsWith("→")
                      ? "text-[var(--neon-soft)]"
                      : l.startsWith("$")
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }
                >
                  {l}
                </div>
              ))}
              {running && <span className="inline-block h-3 w-2 bg-primary animate-pulse align-middle" />}
            </div>
          </div>
        </div>

        {/* Project list */}
        <div className="glass rounded-xl">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <div className="text-sm font-semibold">Monitored repositories</div>
            <div className="text-xs text-muted-foreground">{projects.length} active</div>
          </div>
          <div className="divide-y divide-border">
            {projects.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="grid grid-cols-12 items-center gap-4 px-5 py-3 text-sm hover:bg-card/40 transition"
              >
                <div className="col-span-4 flex items-center gap-3 min-w-0">
                  <GitBranch className="h-4 w-4 text-primary shrink-0" />
                  <div className="min-w-0">
                    <div className="truncate font-medium">{p.name}</div>
                    <div className="truncate text-xs text-muted-foreground terminal">{p.repo}</div>
                  </div>
                </div>
                <div className="col-span-2 text-xs text-muted-foreground">{p.lang}</div>
                <div className="col-span-2 text-xs text-muted-foreground">{p.lastScan}</div>
                <div className="col-span-2">
                  <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${p.risk}%`,
                        background: p.risk > 60 ? "var(--critical)" : p.risk > 35 ? "var(--warn)" : "var(--neon)",
                      }}
                    />
                  </div>
                  <div className="mt-1 text-[10px] text-muted-foreground">Risk {p.risk}</div>
                </div>
                <div className="col-span-2 flex items-center justify-end gap-2">
                  {p.status === "Healthy" && <CheckCircle2 className="h-4 w-4 text-primary" />}
                  <span className="text-xs">{p.status}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
