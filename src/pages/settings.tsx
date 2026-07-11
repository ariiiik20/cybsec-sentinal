import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/sentinel/AppShell";
import { Github, KeyRound, Bell, Save } from "lucide-react";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — Sentinel AI" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const [saved, setSaved] = useState(false);
  return (
    <AppShell>
      <div className="max-w-3xl space-y-6">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
            Configuration
          </div>
          <h1 className="mt-1 text-2xl font-bold">Settings</h1>
        </div>

        <Section
          icon={Github}
          title="Source control"
          desc="Connect a Git provider so agents can ingest repositories."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="GitHub org" value="acme-corp" />
            <Field label="Default branch" value="main" />
          </div>
        </Section>

        <Section icon={KeyRound} title="API keys" desc="Used by Intel Agent and Exploit Analyst.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Tavily API key" value="tvly-•••••••••••e91" mono />
            <Field label="NVD API key" value="nvd-•••••••••••a02" mono />
          </div>
        </Section>

        <Section icon={Bell} title="Alerting" desc="Where to send Critical anomaly notifications.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Slack channel" value="#sec-oncall" />
            <Field label="Pager rotation" value="security-primary" />
          </div>
        </Section>

        <button
          onClick={() => {
            setSaved(true);
            setTimeout(() => setSaved(false), 1800);
          }}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground neon-glow"
        >
          <Save className="h-4 w-4" /> {saved ? "Saved ✓" : "Save changes"}
        </button>
      </div>
    </AppShell>
  );
}

function Section({
  icon: Icon,
  title,
  desc,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <div className="glass rounded-xl p-5">
      <div className="flex items-start gap-3">
        <Icon className="h-4 w-4 text-primary mt-1" />
        <div>
          <div className="text-sm font-semibold">{title}</div>
          <div className="text-xs text-muted-foreground">{desc}</div>
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</span>
      <input
        defaultValue={value}
        className={`mt-1 w-full rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 ${mono ? "terminal text-xs" : ""}`}
      />
    </label>
  );
}
