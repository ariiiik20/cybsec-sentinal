import { Project, Vulnerability, CveItem, Severity } from "@/types";

export interface NetworkStats {
    packetsSec: number;
    uniqueSources: number;
    blocked: number;
}

export interface WsTelemetryMessage {
    type: "TELEMETRY";
    score: number;
    time: string;
    isAnomaly: boolean;
}

const API_BASE = "/api";

export async function fetchProjects(): Promise<Project[]> {
    const res = await fetch(`${API_BASE}/projects`);
    if (!res.ok) throw new Error("Failed to fetch projects");
    return res.json();
}

export async function addProject(project: {
    name: string;
    repo: string;
    lang: string;
    status?: string;
}): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(project),
    });
    if (!res.ok) throw new Error("Failed to create project");
    return res.json();
}

export async function fetchVulnerabilities(params?: {
    q?: string;
    severity?: Severity[];
}): Promise<Vulnerability[]> {
    const url = new URL(`${window.location.origin}${API_BASE}/vulnerabilities`);
    if (params?.q) {
        url.searchParams.set("q", params.q);
    }
    if (params?.severity && params.severity.length > 0) {
        url.searchParams.set("severity", params.severity.join(","));
    }
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error("Failed to fetch vulnerabilities");
    return res.json();
}

export async function patchVulnerability(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/vulnerabilities/${id}/patch`, {
        method: "POST",
    });
    if (!res.ok) throw new Error("Failed to patch vulnerability");
    return res.json();
}

export async function fetchCves(): Promise<CveItem[]> {
    const res = await fetch(`${API_BASE}/cves`);
    if (!res.ok) throw new Error("Failed to fetch CVE feed");
    return res.json();
}

export async function fetchNetworkStats(): Promise<NetworkStats> {
    const res = await fetch(`${API_BASE}/network/stats`);
    if (!res.ok) throw new Error("Failed to fetch network stats");
    return res.json();
}

export async function askAgent(text: string): Promise<{ text: string }> {
    const res = await fetch(`${API_BASE}/agents/exploit/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error("Failed to chat with agent");
    return res.json();
}

export async function applyFixAgent(vulnerabilityId: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/agents/fix/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vulnerabilityId }),
    });
    if (!res.ok) throw new Error("Failed to apply AI patch");
    return res.json();
}

export function connectWebSocket(
    onMessage: (msg: WsTelemetryMessage) => void,
    onClose?: () => void
): WebSocket {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            if (data.type === "TELEMETRY") {
                onMessage(data);
            }
        } catch (e) {
            console.error("Failed to parse WebSocket message:", e);
        }
    };

    if (onClose) {
        ws.onclose = onClose;
    }

    return ws;
}
