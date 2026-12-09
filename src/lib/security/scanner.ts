export type SeverityLevel = "critical" | "high" | "moderate" | "low" | "info";

export interface VulnerabilityFinding {
  packageName: string;
  severity: SeverityLevel;
  title: string;
  url?: string;
  range?: string;
  fixAvailable: boolean;
  fixVersion?: string;
  isBreakingFix?: boolean;
}

export interface AuditSummary {
  total: number;
  counts: Record<SeverityLevel, number>;
  highAndCritical: VulnerabilityFinding[];
}

export interface CodeSecurityFinding {
  file: string;
  line: number;
  ruleId: string;
  severity: "high" | "moderate";
  message: string;
}

interface SecurityRule {
  id: string;
  severity: "high" | "moderate";
  pattern: RegExp;
  message: string;
}

const CODE_SECURITY_RULES: SecurityRule[] = [
  {
    id: "no-eval",
    severity: "high",
    pattern: /\beval\s*\(/,
    message: "Avoid dynamic eval calls, which enable arbitrary code execution.",
  },
  {
    id: "no-new-function",
    severity: "high",
    pattern: /\bnew\s+Function\s*\(/,
    message: "Avoid dynamic Function constructor calls, which enable arbitrary code execution.",
  },
  {
    id: "no-inner-html",
    severity: "moderate",
    pattern: /\.innerHTML\s*=/,
    message: "Avoid assigning to innerHTML; use textContent or safe React rendering.",
  },
  {
    id: "no-hardcoded-secret",
    severity: "high",
    pattern: /(?:api[_-]?key|secret|private[_-]?key)\s*[:=]\s*["'][A-Za-z0-9_\-]{16,}["']/i,
    message: "Potential hardcoded secret detected; move credentials to environment variables.",
  },
  {
    id: "no-unsafe-tls",
    severity: "high",
    pattern: /rejectUnauthorized\s*:\s*false/,
    message: "Avoid disabling TLS certificate verification via rejectUnauthorized.",
  },
  {
    id: "no-sql-interpolation",
    severity: "high",
    pattern: /\bquery\s*\(\s*`[^`]*\$\{/,
    message: "Avoid template-literal interpolation inside SQL queries; use parameterized queries.",
  },
  {
    id: "no-shell-interpolation",
    severity: "high",
    pattern: /\b(?:exec|execSync)\s*\(\s*`[^`]*\$\{/,
    message: "Avoid template-literal interpolation in shell commands; pass an argument array instead.",
  },
];

const SEVERITY_ORDER: Record<SeverityLevel, number> = {
  critical: 0,
  high: 1,
  moderate: 2,
  low: 3,
  info: 4,
};

function normalizeSeverity(value: unknown): SeverityLevel {
  if (
    value === "critical" ||
    value === "high" ||
    value === "moderate" ||
    value === "low" ||
    value === "info"
  ) {
    return value;
  }
  return "info";
}

/**
 * Parses `npm audit --json` output into a structured summary and list of high/critical findings.
 */
export function parseNpmAuditReport(rawJson: string): AuditSummary {
  const counts: Record<SeverityLevel, number> = {
    critical: 0,
    high: 0,
    moderate: 0,
    low: 0,
    info: 0,
  };

  if (!rawJson.trim()) {
    return { total: 0, counts, highAndCritical: [] };
  }

  const parsed = JSON.parse(rawJson) as {
    metadata?: { vulnerabilities?: Partial<Record<SeverityLevel, number>> };
    vulnerabilities?: Record<
      string,
      {
        severity?: string;
        range?: string;
        fixAvailable?: boolean | Record<string, unknown>;
        via?: Array<string | { title?: string; url?: string; severity?: string }>;
      }
    >;
  };

  const metaCounts = parsed.metadata?.vulnerabilities;
  if (metaCounts) {
    counts.critical = Number(metaCounts.critical ?? 0);
    counts.high = Number(metaCounts.high ?? 0);
    counts.moderate = Number(metaCounts.moderate ?? 0);
    counts.low = Number(metaCounts.low ?? 0);
    counts.info = Number(metaCounts.info ?? 0);
  }

  const highAndCritical: VulnerabilityFinding[] = [];
  const vulns = parsed.vulnerabilities ?? {};

  for (const [packageName, entry] of Object.entries(vulns)) {
    const severity = normalizeSeverity(entry.severity);
    if (!metaCounts) {
      counts[severity] += 1;
    }

    if (severity !== "critical" && severity !== "high") {
      continue;
    }

    const firstAdvisory = Array.isArray(entry.via)
      ? entry.via.find((item): item is { title?: string; url?: string } => typeof item === "object" && item !== null)
      : undefined;

    const fixInfo =
      typeof entry.fixAvailable === "object" && entry.fixAvailable !== null
        ? (entry.fixAvailable as { version?: string; isSemVerMajor?: boolean })
        : undefined;

    highAndCritical.push({
      packageName,
      severity,
      title: firstAdvisory?.title ?? `Vulnerable dependency: ${packageName}`,
      url: firstAdvisory?.url,
      range: entry.range,
      fixAvailable: Boolean(entry.fixAvailable),
      ...(fixInfo?.version ? { fixVersion: String(fixInfo.version) } : {}),
      ...(typeof fixInfo?.isSemVerMajor === "boolean"
        ? { isBreakingFix: fixInfo.isSemVerMajor }
        : {}),
    });
  }

  highAndCritical.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

  const total = counts.critical + counts.high + counts.moderate + counts.low + counts.info;
  return { total, counts, highAndCritical };
}

/**
 * Scans source text line-by-line for common code-level security anti-patterns.
 */
export function scanSourceForSecurityIssues(filePath: string, content: string): CodeSecurityFinding[] {
  const findings: CodeSecurityFinding[] = [];
  const lines = content.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^\s*(\/\/|\*)/.test(line)) continue;
    for (const rule of CODE_SECURITY_RULES) {
      if (rule.pattern.test(line)) {
        findings.push({
          file: filePath,
          line: i + 1,
          ruleId: rule.id,
          severity: rule.severity,
          message: rule.message,
        });
      }
    }
  }

  return findings;
}
