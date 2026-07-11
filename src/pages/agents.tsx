import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Terminal,
  Network,
  Cpu,
  ShieldCheck,
  FileCode,
  Send,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/sentinel/AppShell";
import { SeverityBadge } from "@/components/sentinel/SeverityBadge";
import { CveItem } from "@/types";
import { fetchCves, askAgent, applyFixAgent } from "@/lib/api-client";

export const Route = createFileRoute("/agents")({
  head: () => ({ meta: [{ title: "Agents — Sentinel AI" }] }),
  component: Agents,
});

const fileTree = [
  { path: "src/", kind: "dir" },
  { path: "src/server/auth.ts", kind: "file", flag: "Insecure pattern: HS256 with weak secret" },
  { path: "src/server/db.ts", kind: "file" },
  { path: "src/lib/api.ts", kind: "file", flag: "Dependency CVE: axios CSRF" },
  { path: ".env.example", kind: "file", flag: "Secret leak: AKIA••••••••••••OQRS" },
  { path: "infra/", kind: "dir" },
  { path: "infra/Dockerfile", kind: "file", flag: "Container CVE-2024-21626 (runc)" },
  { path: "infra/terraform/s3.tf", kind: "file", flag: "Cloud: PublicReadWrite ACL" },
];

const vulnCode = `// server/routes/search.ts
app.get("/search", async (req, res) => {
  const q = req.query.q;
  // ⚠ direct concatenation of user input
  const rows = await db.raw(
    \`SELECT * FROM items WHERE name LIKE '%\${q}%'\`
  );
  res.json(rows);
});`;

const fixCode = `// server/routes/search.ts
app.get("/search", async (req, res) => {
  const q = z.string().max(100).parse(req.query.q);
  // ✓ parameterized query — driver escapes input
  const rows = await db("items")
    .whereILike("name", \`%\${q}%\`)
    .select("*");
  res.json(rows);
});`;

function Agents() {
  const [tab, setTab] = useState<"scanner" | "intel" | "exploit" | "fix">("scanner");
  const [patched, setPatched] = useState(false);
  const [cves, setCves] = useState<CveItem[]>([]);
  const [chat, setChat] = useState<{ role: "user" | "ai"; text: string }[]>([
    {
      role: "ai",
      text: "I've identified a SQL injection in /search. Want me to walk through how an attacker would exploit it?",
    },
  ]);
  const [input, setInput] = useState("");

  const tabs = [
    { id: "scanner", icon: Terminal, label: "Scanner" },
    { id: "intel", icon: Network, label: "Intel" },
    { id: "exploit", icon: Cpu, label: "Exploit Analyst" },
    { id: "fix", icon: ShieldCheck, label: "Fix" },
  ] as const;

  useEffect(() => {
    fetchCves().then(setCves).catch(console.error);
  }, []);

  const handleApplyPatch = async () => {
    try {
      // The demo vulnerability for SQL injection has ID "V-005"
      const res = await applyFixAgent("V-005");
      if (res.success) {
        setPatched(true);
      }
    } catch (e) {
      console.error("Failed to apply patch:", e);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
              CrewAI Pipeline
            </div>
            <h1 className="mt-1 text-2xl font-bold">Multi-agent dashboard</h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            sequential pipeline · 4 of 4 active
          </div>
        </div>

        {/* Pipeline strip */}
        <div className="grid grid-cols-4 gap-2">
          {tabs.map((t, i) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition ${tab === t.id
                  ? "border-primary/50 bg-card neon-glow"
                  : "border-border bg-card/40 hover:bg-card"
                }`}
            >
              <div className="grid h-8 w-8 place-items-center rounded-md bg-background border border-border">
                <t.icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  Step {i + 1}
                </div>
                <div className="text-sm font-semibold">{t.label}</div>
              </div>
              <span className="ml-auto h-2 w-2 rounded-full bg-primary animate-pulse" />
            </button>
          ))}
        </div>

        {/* Active panel */}
        {tab === "scanner" && (
          <div className="glass rounded-xl p-5">
            <div className="flex items-center gap-2">
              <FileCode className="h-4 w-4 text-primary" />
              <div className="text-sm font-semibold">Repository scan · sentinel-api</div>
            </div>
            <div className="mt-4 grid gap-1 terminal text-xs">
              {fileTree.map((f, i) => (
                <motion.div
                  key={f.path}
                  initial={false}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`flex items-center gap-3 rounded px-2 py-1 ${f.flag ? "bg-destructive/10" : "hover:bg-card/40"}`}
                >
                  <span
                    className={
                      f.kind === "dir" ? "text-[var(--neon-soft)]" : "text-muted-foreground"
                    }
                  >
                    {f.kind === "dir" ? "▸" : "·"}
                  </span>
                  <span className="text-foreground">{f.path}</span>
                  {f.flag && (
                    <span className="ml-auto text-[10px] text-destructive uppercase tracking-widest">
                      {f.flag}
                    </span>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {tab === "intel" && (
          <div className="glass rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Live CVE feed · Tavily + NVD</div>
              <span className="text-[11px] text-muted-foreground">refreshed 12s ago</span>
            </div>
            <div className="mt-4 space-y-2">
              {cves.map((c, i) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-start gap-4 rounded-md border border-border bg-card/40 p-3"
                >
                  <SeverityBadge severity={c.severity} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <span className="terminal text-primary">{c.id}</span>
                      <span>{c.title}</span>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">{c.summary}</div>
                  </div>
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    {c.source} · {c.published}
                  </div>
                </motion.div>
              ))}
              {cves.length === 0 && (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  Loading global threat database...
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "exploit" && (
          <div className="glass rounded-xl p-5">
            <div className="text-sm font-semibold">Attack narrative · SQL injection in /search</div>
            <div className="mt-4 h-72 overflow-auto rounded-md border border-border bg-background/60 p-4 space-y-3">
              {chat.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : ""}`}>
                  <div
                    className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border border-border"
                      }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!input.trim()) return;
                const prompt = input;
                setChat((c) => [...c, { role: "user", text: prompt }]);
                setInput("");
                try {
                  const res = await askAgent(prompt);
                  setChat((c) => [...c, { role: "ai", text: res.text }]);
                } catch (err) {
                  console.error(err);
                  setChat((c) => [
                    ...c,
                    { role: "ai", text: "Sorry, I lost connection to the Exploit analyst agent." },
                  ]);
                }
              }}
              className="mt-3 flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask the Exploit Analyst…"
                className="flex-1 rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
              <button className="rounded-md bg-primary px-3 text-primary-foreground neon-glow">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}

        {tab === "fix" && (
          <div className="glass rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">
                AI-generated patch · /search SQL injection
              </div>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={handleApplyPatch}
                disabled={patched}
                className={`flex items-center gap-2 rounded-md px-4 py-1.5 text-xs font-semibold transition ${patched
                    ? "bg-primary/30 text-primary"
                    : "bg-primary text-primary-foreground neon-glow"
                  }`}
              >
                {patched ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                {patched ? "Patch applied" : "Apply patch"}
              </motion.button>
            </div>
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              <CodeBlock title="Vulnerable" tone="bad" code={vulnCode} />
              <CodeBlock title="Secure patch" tone="good" code={fixCode} />
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function CodeBlock({ title, code, tone }: { title: string; code: string; tone: "good" | "bad" }) {
  const color = tone === "good" ? "var(--neon)" : "var(--critical)";
  return (
    <div className="rounded-lg border border-border bg-background/60 overflow-hidden">
      <div
        className="flex items-center justify-between border-b border-border px-3 py-1.5 text-[11px] uppercase tracking-widest"
        style={{ color }}
      >
        <span>{title}</span>
        <span className="terminal text-muted-foreground">.ts</span>
      </div>
      <pre className="terminal text-xs leading-6 p-4 overflow-auto whitespace-pre">{code}</pre>
    </div>
  );
}
