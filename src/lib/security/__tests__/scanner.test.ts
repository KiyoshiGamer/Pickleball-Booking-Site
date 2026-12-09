import { describe, expect, it } from "vitest";
import { parseNpmAuditReport, scanSourceForSecurityIssues } from "../scanner";

describe("parseNpmAuditReport", () => {
  it("extracts severity counts and sorts high/critical findings", () => {
    const sample = JSON.stringify({
      metadata: {
        vulnerabilities: {
          critical: 1,
          high: 1,
          moderate: 2,
          low: 0,
          info: 0,
        },
      },
      vulnerabilities: {
        postcss: {
          severity: "high",
          range: "<=8.5.22",
          fixAvailable: true,
          via: [{ title: "PostCSS XSS", url: "https://github.com/advisories/GHSA-qx2v-qp2m-jg93" }],
        },
        next: {
          severity: "critical",
          range: "<=16.3.0-preview.10",
          fixAvailable: { name: "next", version: "16.5.1", isSemVerMajor: true },
          via: [{ title: "Next.js DoS", url: "https://github.com/advisories/GHSA-9g9p-9gw9-jx7f" }],
        },
        esbuild: {
          severity: "moderate",
          range: "<=0.24.2",
          fixAvailable: false,
          via: [{ title: "esbuild dev server issue" }],
        },
      },
    });

    const result = parseNpmAuditReport(sample);
    expect(result.total).toBe(4);
    expect(result.counts.critical).toBe(1);
    expect(result.counts.high).toBe(1);
    expect(result.highAndCritical).toHaveLength(2);
    expect(result.highAndCritical[0].packageName).toBe("next");
    expect(result.highAndCritical[0].severity).toBe("critical");
    expect(result.highAndCritical[0].fixVersion).toBe("16.5.1");
    expect(result.highAndCritical[0].isBreakingFix).toBe(true);
    expect(result.highAndCritical[1].packageName).toBe("postcss");
  });

  it("handles empty input gracefully", () => {
    const result = parseNpmAuditReport("   ");
    expect(result.total).toBe(0);
    expect(result.highAndCritical).toEqual([]);
  });
});

describe("scanSourceForSecurityIssues", () => {
  it("flags unsafe eval, innerHTML, and hardcoded secrets", () => {
    const code = [
      "const safe = 1;",
      "const res = eval('2 + 2');",
      "el.innerHTML = userInput;",
      "const apiKey = 'super_secret_token_123456';",
    ].join("\n");

    const findings = scanSourceForSecurityIssues("src/example.ts", code);
    expect(findings.map((f) => f.ruleId)).toEqual([
      "no-eval",
      "no-inner-html",
      "no-hardcoded-secret",
    ]);
    expect(findings[0].line).toBe(2);
  });

  it("flags unsafe TLS, SQL template interpolation, and shell interpolation", () => {
    const code = [
      "const agent = new https.Agent({ rejectUnauthorized: false });",
      "await query(`SELECT * FROM users WHERE id = ${userId}`);",
      "execSync(`rm -rf ${targetDir}`);",
    ].join("\n");

    const findings = scanSourceForSecurityIssues("src/unsafe.ts", code);
    expect(findings.map((f) => f.ruleId)).toEqual([
      "no-unsafe-tls",
      "no-sql-interpolation",
      "no-shell-interpolation",
    ]);
  });

  it("returns no findings for clean code", () => {
    const code = "export function add(a: number, b: number) { return a + b; }";
    expect(scanSourceForSecurityIssues("src/math.ts", code)).toEqual([]);
  });
});
