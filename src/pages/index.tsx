import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Cpu, Network, GitBranch, Sparkles, Terminal } from "lucide-react";
import { SentinelCore } from "@/components/sentinel/SentinelCore";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sentinel AI — Autonomous Cybersecurity Platform" },
      {
        name: "description",
        content:
          "Multi-agent AI security: scan repos, intel CVEs, simulate attacks, and ship one-click patches.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_at_top,_color-mix(in_oklab,var(--neon)_20%,transparent),_transparent_60%)]" />

      {/* Nav */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-md neon-glow">
            <ShieldCheck className="h-4 w-4 text-primary" />
          </div>
          <span className="text-sm font-semibold tracking-widest">SENTINEL AI</span>
        </div>
        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="#agents" className="hover:text-foreground transition">
            Agents
          </a>
          <a href="#engine" className="hover:text-foreground transition">
            Engine
          </a>
          <a href="#intel" className="hover:text-foreground transition">
            Intel
          </a>
        </nav>
        <Link
          to="/dashboard"
          className="group flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground neon-glow"
        >
          Launch Console
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </Link>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-7xl gap-10 px-6 pt-10 pb-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
        <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-[11px] uppercase tracking-widest text-muted-foreground backdrop-blur">
            <Sparkles className="h-3 w-3 text-primary" />
            Autonomous · Multi-agent · Real-time
          </div>
          <h1 className="mt-5 text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl">
            The autonomous <span className="neon-text">security core</span> for modern engineering
            teams.
          </h1>
          <p className="mt-5 max-w-xl text-base text-muted-foreground">
            Sentinel deploys a crew of AI agents that scan your code, ingest live CVE intel,
            simulate adversarial attacks, and ship one-click remediation patches — continuously.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/dashboard"
              className="group flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground neon-glow"
            >
              Enter command center
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link
              to="/projects"
              className="flex items-center gap-2 rounded-md border border-border bg-card/60 px-5 py-2.5 text-sm hover:neon-glow transition"
            >
              <GitBranch className="h-4 w-4" />
              Import a repository
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { k: "12.4k", v: "CVEs ingested / day" },
              { k: "98.2%", v: "Patch accuracy" },
              { k: "<400ms", v: "Anomaly detect" },
            ].map((s) => (
              <div key={s.v} className="rounded-2xl border border-border bg-card/60 p-4">
                <div className="text-2xl font-bold neon-text">{s.k}</div>
                <div className="mt-2 text-[11px] uppercase tracking-wider text-muted-foreground">
                  {s.v}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="relative grid place-items-center mx-auto max-w-[620px] w-full"
        >
          <div className="relative rounded-[2rem] border border-border bg-card/40 p-8 shadow-[0_40px_120px_-70px_rgba(34,197,94,0.55)] backdrop-blur-xl">
            <SentinelCore size={520} active />
          </div>
          <div className="pointer-events-none absolute inset-0">
            {[
              { label: "SCANNER", x: "8%", y: "22%" },
              { label: "INTEL", x: "84%", y: "28%" },
              { label: "EXPLOIT", x: "10%", y: "76%" },
              { label: "FIX", x: "82%", y: "78%" },
            ].map((p) => (
              <div
                key={p.label}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-card/80 px-2 py-1 text-[10px] tracking-widest text-muted-foreground backdrop-blur"
                style={{ left: p.x, top: p.y }}
              >
                <span className="text-primary">●</span> {p.label}
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Agents row */}
      <section id="agents" className="relative z-10 mx-auto max-w-7xl px-6 pb-24">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
              The Crew
            </div>
            <h2 className="mt-1 text-3xl font-bold">Four agents. One mission.</h2>
          </div>
          <Link to="/agents" className="text-sm text-primary hover:underline">
            View live agents →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Terminal,
              name: "Scanner",
              desc: "Static analysis + secret detection across the entire repo tree.",
            },
            {
              icon: Network,
              name: "Intel",
              desc: "Live CVE/Tavily/NVD feed correlated to your dependency graph.",
            },
            {
              icon: Cpu,
              name: "Exploit Analyst",
              desc: "AI builds attack narratives so you understand real impact.",
            },
            {
              icon: ShieldCheck,
              name: "Fix",
              desc: "Generates secure patches with side-by-side diff and one-click apply.",
            },
          ].map((a, i) => (
            <motion.div
              key={a.name}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-3xl border border-border bg-card/70 p-6 shadow-[0_24px_80px_-50px_rgba(0,0,0,0.65)] transition duration-300 hover:neon-glow"
            >
              <a.icon className="h-5 w-5 text-primary" />
              <div className="mt-3 text-sm font-semibold tracking-wide text-foreground">
                {a.name} Agent
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{a.desc}</p>
              <div className="mt-4 flex items-center gap-2 text-[10px] text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                online · v2.4
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 border-t border-border py-6 text-center text-xs text-muted-foreground">
        Sentinel AI · A high-end command center for autonomous defense.
      </footer>
    </div>
  );
}
