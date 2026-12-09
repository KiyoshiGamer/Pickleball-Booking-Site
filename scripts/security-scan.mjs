#!/usr/bin/env node
import { execSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const AS_JSON = process.argv.includes("--json");
const FAIL_ON_VULNS = process.argv.includes("--fail-on-vulns");

const CODE_RULES = [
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

function cleanEnv() {
  const env = { ...process.env };
  delete env.npm_config_allow_scripts;
  return env;
}

function runCommand(cmd) {
  try {
    const stdout = execSync(cmd, {
      cwd: ROOT,
      env: cleanEnv(),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { ok: true, stdout, stderr: "" };
  } catch (err) {
    return {
      ok: false,
      stdout: err.stdout ? String(err.stdout) : "",
      stderr: err.stderr ? String(err.stderr) : String(err.message || ""),
    };
  }
}

function walkSourceFiles(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".next" || entry === "__tests__") continue;
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      walkSourceFiles(full, files);
    } else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry)) {
      files.push(full);
    }
  }
  return files;
}

function runCodeScan() {
  const srcDir = join(ROOT, "src");
  const files = walkSourceFiles(srcDir);
  const findings = [];

  for (const filePath of files) {
    const rel = relative(ROOT, filePath).replace(/\\/g, "/");
    const lines = readFileSync(filePath, "utf8").split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      if (/^\s*(\/\/|\*)/.test(lines[i])) continue;
      for (const rule of CODE_RULES) {
        if (rule.pattern.test(lines[i])) {
          findings.push({
            file: rel,
            line: i + 1,
            ruleId: rule.id,
            severity: rule.severity,
            message: rule.message,
          });
        }
      }
    }
  }

  return { scannedFiles: files.length, findings };
}

function runAudit() {
  const res = runCommand("npm audit --json");
  const raw = res.stdout.trim();
  if (!raw) {
    return { error: res.stderr || "npm audit returned empty output", counts: null, highAndCritical: [] };
  }
  try {
    const parsed = JSON.parse(raw);
    const counts = parsed.metadata?.vulnerabilities ?? {};
    const highAndCritical = [];
    for (const [pkg, info] of Object.entries(parsed.vulnerabilities ?? {})) {
      if (info.severity === "critical" || info.severity === "high") {
        const via = Array.isArray(info.via)
          ? info.via.find((v) => typeof v === "object" && v !== null)
          : undefined;
        const fixInfo =
          typeof info.fixAvailable === "object" && info.fixAvailable !== null
            ? info.fixAvailable
            : undefined;
        highAndCritical.push({
          packageName: pkg,
          severity: info.severity,
          title: via?.title ?? `Vulnerable dependency: ${pkg}`,
          url: via?.url,
          fixAvailable: Boolean(info.fixAvailable),
          ...(fixInfo?.version ? { fixVersion: String(fixInfo.version) } : {}),
          ...(typeof fixInfo?.isSemVerMajor === "boolean"
            ? { isBreakingFix: fixInfo.isSemVerMajor }
            : {}),
        });
      }
    }
    return { counts, highAndCritical };
  } catch (err) {
    return { error: `Failed to parse npm audit JSON: ${err.message}`, counts: null, highAndCritical: [] };
  }
}

const audit = runAudit();
const lint = runCommand("npm run lint");
const typecheck = runCommand("npx tsc --noEmit");
const codeScan = runCodeScan();

const report = {
  timestamp: new Date().toISOString(),
  audit,
  lint: { ok: lint.ok, output: (lint.stdout + "\n" + lint.stderr).trim() },
  typecheck: { ok: typecheck.ok, output: (typecheck.stdout + "\n" + typecheck.stderr).trim() },
  codeScan,
};

if (AS_JSON) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== Vulnerability & Lint Scan Report ===");
  console.log(`TypeScript check: ${report.typecheck.ok ? "PASS" : "FAIL"}`);
  console.log(`ESLint check:     ${report.lint.ok ? "PASS" : "FAIL"}`);
  console.log(`Code security:    ${codeScan.findings.length} finding(s) across ${codeScan.scannedFiles} file(s)`);
  if (codeScan.findings.length > 0) {
    for (const finding of codeScan.findings) {
      console.log(`- [${finding.severity.toUpperCase()}] ${finding.file}:${finding.line} (${finding.ruleId}): ${finding.message}`);
    }
  }
  if (audit.counts) {
    console.log(
      `npm audit:        critical=${audit.counts.critical ?? 0}, high=${audit.counts.high ?? 0}, moderate=${audit.counts.moderate ?? 0}, low=${audit.counts.low ?? 0}`
    );
    if (audit.highAndCritical.length > 0) {
      console.log("\nHigh/Critical Dependency Advisories:");
      for (const item of audit.highAndCritical) {
        const fixLabel = item.fixAvailable
          ? item.fixVersion
            ? ` [fix: ${item.fixVersion}${item.isBreakingFix ? " (major)" : ""}]`
            : " [fix available]"
          : " [no fix]";
        console.log(`- [${item.severity.toUpperCase()}] ${item.packageName}: ${item.title}${item.url ? ` (${item.url})` : ""}${fixLabel}`);
      }
    }
  } else {
    console.log(`npm audit:        ERROR (${audit.error})`);
  }
}

if (
  !report.lint.ok ||
  !report.typecheck.ok ||
  codeScan.findings.length > 0 ||
  (FAIL_ON_VULNS && (Boolean(audit.error) || audit.highAndCritical.length > 0))
) {
  process.exitCode = 1;
}
