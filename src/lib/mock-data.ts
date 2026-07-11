export type Severity = "Critical" | "High" | "Medium" | "Low";

export interface Vulnerability {
  id: string;
  cve: string;
  title: string;
  severity: Severity;
  file: string;
  line: number;
  cvss: number;
  status: "Open" | "Patched" | "Triaging";
  category: string;
  description: string;
  exploitability: number; // 1-10
  impact: number; // 1-10
}

export const vulnerabilities: Vulnerability[] = [
  {
    id: "V-001",
    cve: "CVE-2024-21626",
    title: "runc container escape via /proc/self/fd",
    severity: "Critical",
    file: "infra/Dockerfile",
    line: 14,
    cvss: 9.8,
    status: "Open",
    category: "Container",
    description: "Leaked file descriptor allows breakout to host filesystem.",
    exploitability: 9,
    impact: 10,
  },
  {
    id: "V-002",
    cve: "CVE-2023-45857",
    title: "axios CSRF token leak via XSRF-TOKEN",
    severity: "High",
    file: "src/lib/api.ts",
    line: 42,
    cvss: 8.1,
    status: "Open",
    category: "Dependency",
    description: "Cross-site request forgery via mishandled cookie forwarding.",
    exploitability: 7,
    impact: 8,
  },
  {
    id: "V-003",
    cve: "INTERNAL-014",
    title: "Hard-coded AWS access key in repo",
    severity: "Critical",
    file: ".env.example",
    line: 7,
    cvss: 9.4,
    status: "Triaging",
    category: "Secret Leak",
    description: "AKIA-prefixed key committed to source control.",
    exploitability: 10,
    impact: 9,
  },
  {
    id: "V-004",
    cve: "CVE-2024-28849",
    title: "follow-redirects credential leak",
    severity: "Medium",
    file: "package-lock.json",
    line: 1832,
    cvss: 6.5,
    status: "Open",
    category: "Dependency",
    description: "Authorization header leaked on cross-origin redirect.",
    exploitability: 5,
    impact: 6,
  },
  {
    id: "V-005",
    cve: "INTERNAL-021",
    title: "SQL injection in search endpoint",
    severity: "Critical",
    file: "server/routes/search.ts",
    line: 88,
    cvss: 9.1,
    status: "Open",
    category: "Injection",
    description: "User input concatenated into raw SQL query string.",
    exploitability: 9,
    impact: 9,
  },
  {
    id: "V-006",
    cve: "CVE-2024-24790",
    title: "net/netip IPv4-mapped IPv6 bypass",
    severity: "High",
    file: "go.sum",
    line: 204,
    cvss: 7.5,
    status: "Open",
    category: "Dependency",
    description: "IsPrivate/IsLoopback checks bypassable via IPv4-mapped form.",
    exploitability: 7,
    impact: 7,
  },
  {
    id: "V-007",
    cve: "INTERNAL-033",
    title: "Missing rate limit on /auth/login",
    severity: "Medium",
    file: "server/routes/auth.ts",
    line: 22,
    cvss: 5.9,
    status: "Open",
    category: "Auth",
    description: "No throttling enables credential stuffing attacks.",
    exploitability: 8,
    impact: 5,
  },
  {
    id: "V-008",
    cve: "CVE-2024-29415",
    title: "ip SSRF via octal IP parsing",
    severity: "High",
    file: "package.json",
    line: 31,
    cvss: 7.3,
    status: "Patched",
    category: "Dependency",
    description: "Octal-encoded IPs treated as public, enabling SSRF.",
    exploitability: 6,
    impact: 7,
  },
  {
    id: "V-009",
    cve: "INTERNAL-040",
    title: "JWT signed with weak HS256 secret",
    severity: "High",
    file: "server/auth/jwt.ts",
    line: 12,
    cvss: 7.8,
    status: "Open",
    category: "Crypto",
    description: "Secret is a 12-character ASCII string; brute-forceable.",
    exploitability: 7,
    impact: 8,
  },
  {
    id: "V-010",
    cve: "CVE-2024-37890",
    title: "ws DoS via crafted HTTP headers",
    severity: "Low",
    file: "package-lock.json",
    line: 9120,
    cvss: 3.7,
    status: "Open",
    category: "Dependency",
    description: "Excessive headers cause unbounded memory growth.",
    exploitability: 4,
    impact: 3,
  },
  {
    id: "V-011",
    cve: "INTERNAL-052",
    title: "XSS via unsanitized markdown render",
    severity: "Medium",
    file: "src/components/Markdown.tsx",
    line: 56,
    cvss: 6.1,
    status: "Open",
    category: "XSS",
    description: "dangerouslySetInnerHTML used on user content.",
    exploitability: 6,
    impact: 6,
  },
  {
    id: "V-012",
    cve: "INTERNAL-061",
    title: "Open S3 bucket policy",
    severity: "Critical",
    file: "infra/terraform/s3.tf",
    line: 19,
    cvss: 9.0,
    status: "Open",
    category: "Cloud",
    description: "PublicReadWrite ACL on production assets bucket.",
    exploitability: 9,
    impact: 9,
  },
];

export interface CveItem {
  id: string;
  title: string;
  severity: Severity;
  published: string;
  source: string;
  summary: string;
}

export const cveFeed: CveItem[] = [
  {
    id: "CVE-2026-1029",
    title: "Next.js middleware auth bypass",
    severity: "Critical",
    published: "2026-05-01",
    source: "NVD",
    summary: "Crafted x-middleware-subrequest header bypasses middleware checks.",
  },
  {
    id: "CVE-2026-0884",
    title: "OpenSSL X.509 name constraint OOB read",
    severity: "High",
    published: "2026-04-28",
    source: "Tavily",
    summary: "Out-of-bounds read parsing malformed name constraints.",
  },
  {
    id: "CVE-2026-0712",
    title: "PostgreSQL row-security policy bypass",
    severity: "High",
    published: "2026-04-27",
    source: "NVD",
    summary: "RLS bypass via subquery with SECURITY DEFINER function.",
  },
  {
    id: "CVE-2026-0599",
    title: "curl heap buffer overflow in HSTS",
    severity: "Medium",
    published: "2026-04-25",
    source: "NVD",
    summary: "Long hostnames overflow HSTS cache allocation.",
  },
  {
    id: "CVE-2026-0411",
    title: "Docker BuildKit symlink TOCTOU",
    severity: "High",
    published: "2026-04-24",
    source: "Tavily",
    summary: "Race condition allows host filesystem write during build.",
  },
];

export const projects = [
  {
    id: "p1",
    name: "sentinel-api",
    repo: "github.com/acme/sentinel-api",
    lang: "TypeScript",
    lastScan: "2 min ago",
    risk: 78,
    vulns: 12,
    status: "Scanning" as const,
  },
  {
    id: "p2",
    name: "payments-core",
    repo: "github.com/acme/payments-core",
    lang: "Go",
    lastScan: "1 h ago",
    risk: 42,
    vulns: 6,
    status: "Healthy" as const,
  },
  {
    id: "p3",
    name: "web-dashboard",
    repo: "github.com/acme/web-dashboard",
    lang: "TypeScript",
    lastScan: "3 h ago",
    risk: 64,
    vulns: 9,
    status: "Action needed" as const,
  },
  {
    id: "p4",
    name: "ml-pipeline",
    repo: "github.com/acme/ml-pipeline",
    lang: "Python",
    lastScan: "1 d ago",
    risk: 31,
    vulns: 3,
    status: "Healthy" as const,
  },
  {
    id: "p5",
    name: "edge-gateway",
    repo: "github.com/acme/edge-gateway",
    lang: "Rust",
    lastScan: "5 h ago",
    risk: 22,
    vulns: 2,
    status: "Healthy" as const,
  },
];

export const severityColor: Record<Severity, string> = {
  Critical: "var(--critical)",
  High: "var(--warn)",
  Medium: "var(--info)",
  Low: "var(--neon-soft)",
};

export function generateAnomalySeries(points = 60) {
  const base = Date.now() - points * 60_000;
  return Array.from({ length: points }, (_, i) => {
    const noise = Math.random() * 0.25;
    const spike = i === 18 || i === 41 ? 0.6 + Math.random() * 0.3 : 0;
    return {
      t: new Date(base + i * 60_000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      score: +(0.15 + noise + spike).toFixed(3),
      threshold: 0.55,
    };
  });
}
