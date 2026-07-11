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
    exploitability: number;
    impact: number;
}

export interface CveItem {
    id: string;
    title: string;
    severity: Severity;
    published: string;
    source: string;
    summary: string;
}

export interface Project {
    id: string;
    name: string;
    repo: string;
    lang: string;
    lastScan: string;
    risk: number;
    vulns: number;
    status: "Scanning" | "Healthy" | "Action needed";
}
