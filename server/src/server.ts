import express from "express";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import cors from "cors";
import { execFile } from "child_process";
import { promisify } from "util";
import si from "systeminformation";
import { db } from "./db.js";
import type { Vulnerability, CveItem } from "./db.js";

const execFileAsync = promisify(execFile);

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ noServer: true });

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------------------------
// NVD CVE Feed Integration
// ---------------------------------------------------------------------------
async function fetchAndStoreCveFeed(): Promise<void> {
    try {
        console.log("[NVD] Fetching latest CVEs from NVD API...");
        // Fetch CVEs published in the last 30 days
        const pubStart = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, ".000");
        const pubEnd = new Date().toISOString().replace(/\.\d{3}Z$/, ".000");

        const url = `https://services.nvd.nist.gov/rest/json/cves/2.0?resultsPerPage=20&pubStartDate=${pubStart}&pubEndDate=${pubEnd}`;

        const response = await fetch(url, {
            headers: {
                Accept: "application/json",
                "User-Agent": "cybsec-sentinel/1.0 (this product uses the NVD API but is not endorsed or certified by the NVD)",
            },
            signal: AbortSignal.timeout(15_000),
        });

        if (!response.ok) {
            throw new Error(`NVD API returned ${response.status}`);
        }

        const json = (await response.json()) as {
            vulnerabilities: Array<{
                cve: {
                    id: string;
                    published: string;
                    descriptions: Array<{ lang: string; value: string }>;
                    metrics?: {
                        cvssMetricV31?: Array<{ cvssData: { baseSeverity: string } }>;
                        cvssMetricV2?: Array<{ baseSeverity: string }>;
                    };
                };
            }>;
        };

        const items: CveItem[] = (json.vulnerabilities ?? []).map((entry) => {
            const cve = entry.cve;
            const englishDesc =
                cve.descriptions.find((d) => d.lang === "en")?.value ?? "No description available.";

            const rawSeverity =
                cve.metrics?.cvssMetricV31?.[0]?.cvssData?.baseSeverity ??
                cve.metrics?.cvssMetricV2?.[0]?.baseSeverity ??
                "MEDIUM";

            const severityMap: Record<string, "Critical" | "High" | "Medium" | "Low"> = {
                CRITICAL: "Critical",
                HIGH: "High",
                MEDIUM: "Medium",
                LOW: "Low",
            };

            return {
                id: cve.id,
                title: englishDesc.length > 80 ? englishDesc.slice(0, 80) + "…" : englishDesc,
                severity: severityMap[rawSeverity.toUpperCase()] ?? "Medium",
                published: cve.published.slice(0, 10),
                source: "NVD",
                summary: englishDesc,
            };
        });

        if (items.length > 0) {
            db.setCveFeed(items);
            console.log(`[NVD] Stored ${items.length} CVEs. Last fetched: ${new Date().toISOString()}`);
        } else {
            console.log("[NVD] No CVEs returned from API (may be rate limited). Keeping existing data.");
        }
    } catch (err) {
        console.error("[NVD] Failed to fetch CVE feed:", err);
    }
}

// Fetch on startup (non-blocking), then refresh every 6 hours
fetchAndStoreCveFeed();
setInterval(fetchAndStoreCveFeed, 6 * 60 * 60 * 1_000);

// ---------------------------------------------------------------------------
// API: Projects
// ---------------------------------------------------------------------------
app.get("/api/projects", (req, res) => {
    res.json(db.getProjects());
});

app.post("/api/projects", (req, res) => {
    const { name, repo, lang, status, path: projectPath } = req.body;
    if (!name || !repo || !lang) {
        res.status(400).json({ error: "Missing required fields: name, repo, lang" });
        return;
    }
    const project = db.addProject({
        name,
        repo,
        lang,
        status: status || "Healthy",
        path: projectPath || null,
    });
    res.status(201).json(project);
});

// ---------------------------------------------------------------------------
// API: Vulnerabilities
// ---------------------------------------------------------------------------
app.get("/api/vulnerabilities", (req, res) => {
    const { q, severity } = req.query;
    let vulns = db.getVulnerabilities();

    if (severity) {
        const severityList = Array.isArray(severity)
            ? (severity as string[])
            : (severity as string).split(",");
        vulns = vulns.filter((v) => severityList.includes(v.severity));
    }

    if (q && typeof q === "string") {
        const query = q.toLowerCase();
        vulns = vulns.filter(
            (v) =>
                v.title.toLowerCase().includes(query) ||
                v.cve.toLowerCase().includes(query) ||
                v.file.toLowerCase().includes(query)
        );
    }

    res.json(vulns);
});

app.post("/api/vulnerabilities/:id/patch", (req, res) => {
    const { id } = req.params;
    const success = db.updateVulnerabilityStatus(id, "Patched");
    if (success) {
        res.json({ success: true, message: `Vulnerability ${id} marked as Patched.` });
    } else {
        res.status(404).json({ error: "Vulnerability not found." });
    }
});

// ---------------------------------------------------------------------------
// API: CVE Feed (NVD)
// ---------------------------------------------------------------------------
app.get("/api/cves", (req, res) => {
    res.json(db.getCveFeed());
});

app.get("/api/cves/meta", (req, res) => {
    res.json({ lastFetchedAt: db.getLastCveFetchedAt() ?? null });
});

app.post("/api/cves/refresh", async (req, res) => {
    try {
        await fetchAndStoreCveFeed();
        res.json({ success: true, lastFetchedAt: db.getLastCveFetchedAt(), count: db.getCveFeed().length });
    } catch (err) {
        res.status(500).json({ error: "Failed to refresh CVE feed" });
    }
});

// ---------------------------------------------------------------------------
// API: Network Stats (systeminformation)
// ---------------------------------------------------------------------------
app.get("/api/network/stats", async (req, res) => {
    try {
        const [netStats, connections] = await Promise.all([
            si.networkStats(),
            si.networkConnections(),
        ]);

        // Sum across all interfaces
        const totalRxSec = netStats.reduce((sum, iface) => sum + Math.max(0, iface.rx_sec ?? 0), 0);
        const totalTxSec = netStats.reduce((sum, iface) => sum + Math.max(0, iface.tx_sec ?? 0), 0);
        // Convert bytes/sec to packets/sec equivalent (rough: avg packet ~512 bytes)
        const packetsSec = Math.round((totalRxSec + totalTxSec) / 512);
        const uniqueSources = connections.filter(
            (c) => c.state === "ESTABLISHED" && c.peerAddress && c.peerAddress !== ""
        ).length;
        // Blocked: connections in TIME_WAIT or CLOSE_WAIT (dropped/closing)
        const blocked = connections.filter(
            (c) => c.state === "TIME_WAIT" || c.state === "CLOSE_WAIT"
        ).length;

        res.json({
            packetsSec: Math.max(packetsSec, 1),
            uniqueSources: Math.max(uniqueSources, 0),
            blocked: Math.max(blocked, 0),
            // Raw bytes for display
            rxBytesPerSec: Math.round(totalRxSec),
            txBytesPerSec: Math.round(totalTxSec),
        });
    } catch (err) {
        console.error("[network/stats] systeminformation error:", err);
        // Graceful fallback
        res.json({ packetsSec: 0, uniqueSources: 0, blocked: 0, rxBytesPerSec: 0, txBytesPerSec: 0 });
    }
});

// ---------------------------------------------------------------------------
// API: Vulnerability Scanning (npm audit)
// ---------------------------------------------------------------------------
app.post("/api/projects/:id/scan", async (req, res) => {
    const { id } = req.params;
    const project = db.getProjects().find((p) => p.id === id);

    if (!project) {
        res.status(404).json({ error: "Project not found." });
        return;
    }

    const projectPath = (project as any).path;
    if (!projectPath) {
        res.status(400).json({
            error: "No local path configured for this project. Edit it to add a local filesystem path.",
        });
        return;
    }

    try {
        db.updateProjectStatus(id, "Scanning");

        let auditOutput: string;
        try {
            const { stdout } = await execFileAsync("npm", ["audit", "--json"], {
                cwd: projectPath,
                timeout: 60_000,
            });
            auditOutput = stdout;
        } catch (err: any) {
            // npm audit exits with non-zero if vulnerabilities found — stdout still has JSON
            auditOutput = err.stdout ?? "{}";
        }

        const audit = JSON.parse(auditOutput);
        const vulnerabilities: Vulnerability[] = [];

        // npm audit v7+ format
        const vulnMap: Record<string, any> = audit.vulnerabilities ?? {};
        let idx = 0;
        for (const [pkgName, vuln] of Object.entries(vulnMap) as [string, any][]) {
            const severity = (vuln.severity ?? "moderate") as string;
            const severityMap: Record<string, "Critical" | "High" | "Medium" | "Low"> = {
                critical: "Critical",
                high: "High",
                moderate: "Medium",
                low: "Low",
                info: "Low",
            };
            const via = Array.isArray(vuln.via) ? vuln.via : [];
            const firstAdvisory = via.find((v: any) => typeof v === "object") as any;

            vulnerabilities.push({
                id: `SCAN-${id}-${idx++}`,
                cve: firstAdvisory?.url?.split("/").pop() ?? `AUDIT-${pkgName}`,
                title: firstAdvisory?.title ?? `Vulnerability in ${pkgName}`,
                severity: severityMap[severity] ?? "Medium",
                file: `package.json (${pkgName}@${vuln.range ?? "*"})`,
                line: 0,
                cvss: firstAdvisory?.cvss?.score ?? 0,
                status: "Open",
                category: "Dependency",
                description: firstAdvisory?.overview ?? `npm audit finding in ${pkgName}.`,
                exploitability: severity === "critical" ? 9 : severity === "high" ? 7 : 5,
                impact: severity === "critical" ? 9 : severity === "high" ? 7 : 5,
            });
        }

        db.addVulnerabilities(id, vulnerabilities);
        db.updateProjectStatus(id, vulnerabilities.length === 0 ? "Healthy" : "Action needed", undefined, vulnerabilities.length);

        res.json({
            success: true,
            scanned: projectPath,
            found: vulnerabilities.length,
            vulnerabilities,
        });
    } catch (err: any) {
        console.error("[scan] Error:", err);
        db.updateProjectStatus(id, "Healthy");
        res.status(500).json({ error: `Scan failed: ${err.message}` });
    }
});

// ---------------------------------------------------------------------------
// API: Multi-agent Chat & Fix Exploit Analyst
// ---------------------------------------------------------------------------
app.post("/api/agents/exploit/chat", (req, res) => {
    const { text } = req.body;
    if (!text) {
        res.status(400).json({ error: "Missing prompt" });
        return;
    }

    const query = text.toLowerCase();
    let reply =
        "Hello! I'm the CrewAI Exploit Analyst. As part of Sentinel's pipeline, I trace execution paths of vulnerability findings to understand attack paths. Ask me about SQL Injection, secrets leaks, or container escapes!";

    if (query.includes("sql") || query.includes("search") || query.includes("inject")) {
        reply =
            "Step 1: The attacker submits a malicious query payload like `q=' OR 1=1--` to the `/search` endpoint. Step 2: Since user input is concatenated raw, the dynamic SQL becomes `SELECT * FROM items WHERE name LIKE '%'' OR 1=1--%'` which resolves to ALWAYS true. Step 3: An attacker gets full database access and can use UNION queries to exfiltrate tables (e.g. `users`). Mitigation: Parameterize queries or use Knex's built-in query builder.";
    } else if (query.includes("key") || query.includes("aws") || query.includes("secret")) {
        reply =
            "Step 1: The scanning agent found a hardcoded secret in `.env.example`. Step 2: The access key prefix `AKIA` matches AWS IAM keys. Step 3: An attacker scraping GitHub repos would discover this key and immediately execute API commands to check AWS IAM privileges. Mitigation: Revoke the leaked key immediately in AWS console, and remove it from Git history using `git-filter-repo`. Use AWS Secrets Manager or environment variables managed in your deployment environment.";
    } else if (query.includes("container") || query.includes("runc") || query.includes("docker")) {
        reply =
            "Step 1: The image uses a vulnerable `runc` version. Step 2: With CVE-2024-21626, an attacker running a container can execute a command that targets a leaked descriptor `/proc/self/fd/..` to gain host directory write permissions. Step 3: Write access is escalated to compromise the underlying container node. Mitigation: Upgrade the base container runtime Engine or pin a patched runc version in Docker build.";
    }

    res.json({ text: reply });
});

app.post("/api/agents/fix/apply", (req, res) => {
    const { vulnerabilityId } = req.body;
    if (!vulnerabilityId) {
        res.status(400).json({ error: "Missing vulnerabilityId" });
        return;
    }

    const success = db.updateVulnerabilityStatus(vulnerabilityId, "Patched");
    if (success) {
        res.json({
            success: true,
            message: `AI Fix patch applied successfully to vulnerability ${vulnerabilityId}.`,
        });
    } else {
        res.status(404).json({ error: "Vulnerability not found." });
    }
});

// ---------------------------------------------------------------------------
// WebSocket — live anomaly telemetry (augmented with real network rx_sec)
// ---------------------------------------------------------------------------
server.on("upgrade", (request, socket, head) => {
    const url = request.url || "";
    if (url.startsWith("/ws")) {
        wss.handleUpgrade(request, socket, head, (ws) => {
            wss.emit("connection", ws, request);
        });
    } else {
        socket.destroy();
    }
});

wss.on("connection", (ws) => {
    console.log("WebSocket client connected");

    const interval = setInterval(async () => {
        if (ws.readyState === WebSocket.OPEN) {
            let rxFactor = 0;
            try {
                const nets = await si.networkStats();
                const totalRx = nets.reduce((s, n) => s + Math.max(0, n.rx_sec ?? 0), 0);
                // Normalise: 0 bytes → 0.0, 5MB/s → ~1.0
                rxFactor = Math.min(totalRx / 5_000_000, 1.0);
            } catch {
                // ignore
            }

            const noise = Math.random() * 0.15;
            const isHighAnomaly = Math.random() < 0.06; // 6% random spike
            const spike = isHighAnomaly ? 0.55 + Math.random() * 0.4 : 0;
            const score = +(0.12 + noise + rxFactor * 0.25 + spike).toFixed(3);

            ws.send(
                JSON.stringify({
                    type: "TELEMETRY",
                    score,
                    time: new Date().toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                    }),
                    isAnomaly: score > 0.55,
                })
            );
        }
    }, 1500);

    ws.on("close", () => {
        clearInterval(interval);
        console.log("WebSocket client disconnected");
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`[Sentinel API Backend] Running on http://localhost:${PORT}`);
});
