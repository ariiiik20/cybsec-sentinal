import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useState } from "react";
import {
  LayoutDashboard,
  GitBranch,
  ShieldAlert,
  Activity,
  Settings,
  Search,
  ChevronLeft,
  ChevronRight,
  Zap,
  ChevronDown,
  ShieldCheck,
  FileWarning,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: GitBranch },
  { to: "/agents", label: "Agents", icon: ShieldCheck },
  { to: "/vulnerabilities", label: "Vulnerability Report", icon: FileWarning },
  { to: "/cve", label: "Vulnerability DB", icon: ShieldAlert },
  { to: "/network", label: "Network Monitor", icon: Activity },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Sidebar */}
      <aside
        className={`relative shrink-0 border-r border-border bg-sidebar transition-[width] duration-300 ${
          collapsed ? "w-[72px]" : "w-[248px]"
        }`}
      >
        <div className="flex h-14 items-center gap-2 px-4 border-b border-border">
          <div className="relative h-7 w-7 rounded-md neon-glow grid place-items-center">
            <ShieldCheck className="h-4 w-4 text-primary" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-wide">SENTINEL AI</span>
              <span className="text-[10px] text-muted-foreground">Autonomous Security</span>
            </div>
          )}
        </div>

        <nav className="p-2 space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = path === item.to || (item.to !== "/dashboard" && path.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`group flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all ${
                  active
                    ? "bg-sidebar-accent text-foreground neon-glow"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-primary" : ""}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {active && !collapsed && (
                  <motion.span
                    layoutId="navdot"
                    className="ml-auto h-1.5 w-1.5 rounded-full bg-primary"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={() => setCollapsed((c) => !c)}
          className="absolute -right-3 top-16 grid h-6 w-6 place-items-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground hover:neon-glow transition"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </button>

        {!collapsed && (
          <div className="absolute bottom-3 left-3 right-3 rounded-md border border-border bg-card/60 p-3 text-xs">
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              4 agents online
            </div>
            <div className="mt-1 text-muted-foreground">CPU 18% · Mem 1.2 GB</div>
          </div>
        )}
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={path}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="p-6"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function TopBar() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/70 backdrop-blur-md px-6">
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder="Search vulnerabilities, CVEs, repositories…"
          className="w-full rounded-md border border-border bg-card/50 pl-9 pr-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
        />
        <kbd className="absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
          ⌘K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button className="flex items-center gap-2 rounded-md border border-border bg-card/60 px-3 py-1.5 text-xs hover:neon-glow transition">
          <span className="h-2 w-2 rounded-full bg-primary" />
          Acme Org
          <ChevronDown className="h-3 w-3" />
        </button>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          className="flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground neon-glow"
        >
          <Zap className="h-3.5 w-3.5" />
          Quick Scan
        </motion.button>
      </div>
    </header>
  );
}
