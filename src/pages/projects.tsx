import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  GitBranch,
  Github,
  Play,
  CheckCircle2,
  Loader2,
  ScanLine,
  AlertTriangle,
  FolderOpen,
} from "lucide-react";
import { AppShell } from "@/components/sentinel/AppShell";
import { Project } from "@/types";
import { fetchProjects, addProject } from "@/lib/api-client";

export const Route = createFileRoute("/projects")({
  head: () => ({ meta: [{ title: "Projects — Sentinel AI" }] }),
  component: Projects,
});

const cloneScript = [
  "$ sentinel ingest --repo <REPO_URL>",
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
  const [projectsList, setProjectsList] = useState<Project[]>([]);
  const [url, setUrl] = useState("https://github.com/acme/payments-core");
  const [localPath, setLocalPath] = useState("");
  const [running, setRunning] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const [scanningId, setScanningId] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<{ id: string; found: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const loadProjects = () => {
    fetchProjects().then(setProjectsList).catch(console.error);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (!running) return;
    setLines([]);
    let i = 0;
    const id = setInterval(() => {
      let logLine = cloneScript[i].replace("<REPO_URL>", url);
      setLines((l) => [...l, logLine]);
      i++;
      if (i >= cloneScript.length) {
        clearInterval(id);

        const parts = url.split("/");
        const name = parts[parts.length - 1] || "unknown-repo";
        const cleanRepo = url.replace("https://", "").replace("http://", "");

        let lang = "TypeScript";
        if (name.includes("go") || name.includes("payments")) lang = "Go";
        else if (name.includes("rust") || name.includes("gateway")) lang = "Rust";
        else if (name.includes("ml") || name.includes("python") || name.includes("pipeline"))
          lang = "Python";

        addProject({
          name,
          repo: cleanRepo,
          lang,
          status: "Healthy",
          path: localPath.trim() || undefined,
        } as any)
          .then(() => {
            loadProjects();
            setRunning(false);
          })
          .catch((e) => {
            console.error(e);
            setRunning(false);
          });
      }
    }, 320);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  async function handleScan(project: Project) {
    setScanningId(project.id);
    setScanResult(null);
    try {
      const res = await fetch(`/api/projects/${project.id}/scan`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setScanResult({ id: project.id, found: data.found });
        loadProjects();
      } else {
        setScanResult({ id: project.id, found: -1 });
      }
    } catch {
      setScanResult({ id: project.id, found: -1 });
    } finally {
      setScanningId(null);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
            Ingestion
          </div>
          <h1 className="mt-1 text-2xl font-bold">Projects & repositories</h1>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Import card */}
          <div className="glass rounded-xl p-5 lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <Github className="h-4 w-4 text-primary" />
              <div className="text-sm font-semibold">Import repository</div>
            </div>
            <p className="text-xs text-muted-foreground">
              Paste a GitHub URL. Optionally add a{" "}
              <span className="text-primary">local filesystem path</span> to enable real{" "}
              <code className="bg-card px-1 rounded text-[11px]">npm audit</code> scanning.
            </p>
            <div className="space-y-2">
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/org/repo"
                className="w-full rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 terminal"
              />
              <div className="flex items-center gap-2">
                <FolderOpen className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <input
                  value={localPath}
                  onChange={(e) => setLocalPath(e.target.value)}
                  placeholder="/home/user/my-project  (optional, for npm audit)"
                  className="w-full rounded-md border border-border bg-input/40 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring/40 terminal"
                />
              </div>
              {localPath && (
                <p className="text-[10px] text-primary">
                  ✓ Local path set — "Scan Now" will run real npm audit on this folder
                </p>
              )}
            </div>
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

          {/* Terminal */}
          <div className="lg:col-span-3 relative overflow-hidden rounded-xl border border-border bg-[#020403] scanline">
            <div className="flex items-center gap-2 border-b border-border bg-card/50 px-4 py-2">
              <span className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--warn)]/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-primary/70" />
              <span className="ml-3 text-[10px] uppercase tracking-widest text-muted-foreground">
                sentinel · clone session
              </span>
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
              {running && (
                <span className="inline-block h-3 w-2 bg-primary animate-pulse align-middle" />
              )}
            </div>
          </div>
        </div>

        {/* Project list */}
        <div className="glass rounded-xl">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <div className="text-sm font-semibold">Monitored repositories</div>
            <div className="text-xs text-muted-foreground">{projectsList.length} active</div>
          </div>
          <div className="divide-y divide-border">
            {projectsList.map((p, i) => (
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
                    {(p as any).path && (
                      <div className="truncate text-[10px] text-primary/70 terminal">
                        📂 {(p as any).path}
                      </div>
                    )}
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
                        background:
                          p.risk > 60
                            ? "var(--critical)"
                            : p.risk > 35
                              ? "var(--warn)"
                              : "var(--neon)",
                      }}
                    />
                  </div>
                  <div className="mt-1 text-[10px] text-muted-foreground">Risk {p.risk}</div>
                </div>
                <div className="col-span-2 flex items-center justify-end gap-2">
                  {/* Scan Now button */}
                  {(p as any).path ? (
                    <button
                      onClick={() => handleScan(p)}
                      disabled={scanningId === p.id}
                      title="Run npm audit on local path"
                      className="flex items-center gap-1 rounded-md bg-card border border-border px-2 py-1 text-[11px] hover:neon-glow transition disabled:opacity-50"
                    >
                      {scanningId === p.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <ScanLine className="h-3 w-3 text-primary" />
                      )}
                      {scanningId === p.id ? "Scanning…" : "Scan Now"}
                    </button>
                  ) : (
                    <span className="text-[10px] text-muted-foreground/50">no path</span>
                  )}
                  {/* Scan result indicator */}
                  {scanResult?.id === p.id && (
                    <span
                      className={`text-[10px] ${scanResult.found > 0 ? "text-[var(--warn)]" : "text-primary"}`}
                    >
                      {scanResult.found < 0
                        ? "error"
                        : scanResult.found === 0
                          ? "✓ clean"
                          : `⚠ ${scanResult.found} found`}
                    </span>
                  )}
                  {p.status === "Healthy" && !((p as any).path) && (
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  )}
                  {p.status === "Action needed" && (
                    <AlertTriangle className="h-4 w-4 text-[var(--warn)]" />
                  )}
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
