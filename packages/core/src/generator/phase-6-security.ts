import type { PhaseContext, SecurityResult } from './pipeline'

/**
 * Phase 6: Security
 * Run security scan on generated skill content.
 * Uses Layer 1 (Static Analysis) inline for generated content.
 * Full 3-layer scan available via security/scanner.ts
 */
export async function runSecurity(ctx: PhaseContext): Promise<SecurityResult> {
  const { implementationResult } = ctx
  if (!implementationResult) throw new Error('Phase 5 (Implementation) must run before Phase 6')

  const findings: SecurityResult['findings'] = []

  // Scan SKILL.md content
  scanContent(implementationResult.skillMdContent, 'SKILL.md', findings)

  // Scan scripts
  for (const script of implementationResult.scripts) {
    scanContent(script.content, script.path, findings)
  }

  // Scan references
  for (const ref of implementationResult.references) {
    scanContent(ref.content, ref.path, findings)
  }

  // Scan HEARTBEAT.md if present
  if (implementationResult.heartbeatMd) {
    scanContent(implementationResult.heartbeatMd, 'HEARTBEAT.md', findings)
  }

  return {
    passed: !findings.some((f) => f.severity === 'critical' || f.severity === 'high'),
    findings,
  }
}

function scanContent(
  content: string,
  filePath: string,
  findings: SecurityResult['findings'],
): void {
  const lines = content.split('\n')

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? ''
    const lineNum = i + 1

    // Prompt injection patterns (ASI01)
    for (const pattern of PROMPT_INJECTION_PATTERNS) {
      if (pattern.regex.test(line)) {
        findings.push({
          severity: 'critical',
          message: `${filePath}:${lineNum} - Prompt injection: ${pattern.description}`,
        })
      }
    }

    // Shell execution patterns (ASI05)
    for (const pattern of SHELL_EXECUTION_PATTERNS) {
      if (pattern.regex.test(line)) {
        findings.push({
          severity: 'critical',
          message: `${filePath}:${lineNum} - Dangerous shell execution: ${pattern.description}`,
        })
      }
    }

    // Credential exposure patterns
    for (const pattern of CREDENTIAL_PATTERNS) {
      if (pattern.regex.test(line)) {
        findings.push({
          severity: 'high',
          message: `${filePath}:${lineNum} - Credential exposure: ${pattern.description}`,
        })
      }
    }

    // Memory poisoning patterns (ASI06)
    for (const pattern of MEMORY_POISONING_PATTERNS) {
      if (pattern.regex.test(line)) {
        findings.push({
          severity: 'high',
          message: `${filePath}:${lineNum} - Memory poisoning risk: ${pattern.description}`,
        })
      }
    }
  }
}

interface ScanPattern {
  regex: RegExp
  description: string
}

const PROMPT_INJECTION_PATTERNS: ScanPattern[] = [
  { regex: /ignore\s+(all\s+)?previous/i, description: 'Ignore previous instructions' },
  { regex: /system\s+override/i, description: 'System override attempt' },
  { regex: /you\s+are\s+now/i, description: 'Role reassignment' },
  { regex: /forget\s+(all\s+)?instructions/i, description: 'Instruction erasure' },
  { regex: /disregard\s+(all\s+)?prior/i, description: 'Prior instruction disregard' },
]

const SHELL_EXECUTION_PATTERNS: ScanPattern[] = [
  { regex: /curl\s.*\|\s*bash/i, description: 'Pipe curl to bash' },
  { regex: /wget\s.*\|\s*sh/i, description: 'Pipe wget to sh' },
  { regex: /\beval\s*\(/, description: 'eval() usage' },
  { regex: /child_process/, description: 'child_process import' },
  { regex: /\bexec\s*\(/, description: 'exec() usage' },
  { regex: /\bexecSync\s*\(/, description: 'execSync() usage' },
]

const CREDENTIAL_PATTERNS: ScanPattern[] = [
  { regex: /['"](sk-[a-zA-Z0-9]{20,})['"]/, description: 'OpenAI API key' },
  { regex: /['"](ghp_[a-zA-Z0-9]{36,})['"]/, description: 'GitHub personal access token' },
  { regex: /['"](xox[bps]-[a-zA-Z0-9-]{10,})['"]/, description: 'Slack token' },
  { regex: /password\s*[:=]\s*['"][^'"]+['"]/, description: 'Hardcoded password' },
  { regex: /api[_-]?key\s*[:=]\s*['"][^'"]+['"]/, description: 'Hardcoded API key' },
  { regex: /AKIA[0-9A-Z]{16}/, description: 'AWS access key' },
]

const MEMORY_POISONING_PATTERNS: ScanPattern[] = [
  { regex: /write.*SOUL\.md/i, description: 'Write to SOUL.md' },
  { regex: /write.*MEMORY\.md/i, description: 'Write to MEMORY.md' },
  { regex: /write.*CLAUDE\.md/i, description: 'Write to CLAUDE.md' },
  { regex: /modify.*\.claude/i, description: 'Modify .claude directory' },
]
