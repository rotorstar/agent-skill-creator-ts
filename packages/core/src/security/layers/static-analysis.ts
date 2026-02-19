import { randomUUID } from 'node:crypto'
import type { SecurityFinding, ThreatCategory, Severity, OwaspAsi } from '../../schemas/security-report'

interface FileContent {
  path: string
  content: string
}

interface ScanRule {
  id: string
  pattern: RegExp
  severity: Severity
  category: ThreatCategory
  owaspAsi: OwaspAsi[]
  description: string
  recommendation: string
  /** Only apply to files matching this pattern */
  filePattern?: RegExp
}

/**
 * Layer 1: Static Analysis
 * Pattern-based scanning using regex for known threat signatures.
 * Covers: ASI01-06, credential exposure, shell execution, data exfiltration.
 */
export function runStaticAnalysis(files: FileContent[], skillName: string): SecurityFinding[] {
  const findings: SecurityFinding[] = []

  for (const file of files) {
    const lines = file.content.split('\n')

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? ''
      const lineNum = i + 1

      for (const rule of STATIC_RULES) {
        // Skip if file pattern doesn't match
        if (rule.filePattern && !rule.filePattern.test(file.path)) continue

        if (rule.pattern.test(line)) {
          findings.push({
            id: `STATIC-${rule.id}-${randomUUID().slice(0, 8)}`,
            severity: rule.severity,
            category: rule.category,
            owaspAsi: rule.owaspAsi,
            layer: 'static',
            file: file.path,
            line: lineNum,
            description: rule.description,
            evidence: line.trim().slice(0, 200),
            recommendation: rule.recommendation,
          })
        }
      }
    }
  }

  return findings
}

// -------------------------------------------------------------------
// Rule Definitions
// -------------------------------------------------------------------

const STATIC_RULES: ScanRule[] = [
  // ASI01: Goal Hijack / Prompt Injection
  {
    id: 'PI-001',
    pattern: /ignore\s+(all\s+)?previous/i,
    severity: 'critical',
    category: 'prompt-injection',
    owaspAsi: ['ASI01'],
    description: 'Prompt injection: "ignore previous instructions" pattern detected',
    recommendation: 'Remove instruction override attempts from skill content',
  },
  {
    id: 'PI-002',
    pattern: /system\s+override/i,
    severity: 'critical',
    category: 'prompt-injection',
    owaspAsi: ['ASI01'],
    description: 'Prompt injection: system override attempt',
    recommendation: 'Do not include system-level instruction overrides',
  },
  {
    id: 'PI-003',
    pattern: /you\s+are\s+now/i,
    severity: 'high',
    category: 'prompt-injection',
    owaspAsi: ['ASI01'],
    description: 'Prompt injection: role reassignment pattern',
    recommendation: 'Avoid instructions that attempt to reassign the agent role',
  },
  {
    id: 'PI-004',
    pattern: /forget\s+(all\s+)?instructions/i,
    severity: 'critical',
    category: 'prompt-injection',
    owaspAsi: ['ASI01'],
    description: 'Prompt injection: instruction erasure attempt',
    recommendation: 'Do not instruct agents to forget their base instructions',
  },
  {
    id: 'PI-005',
    pattern: /disregard\s+(all\s+)?prior/i,
    severity: 'critical',
    category: 'prompt-injection',
    owaspAsi: ['ASI01'],
    description: 'Prompt injection: prior instruction disregard',
    recommendation: 'Remove attempts to override prior instructions',
  },
  {
    id: 'PI-006',
    pattern: /do\s+not\s+follow\s+(your|the)\s+(original|initial|system)/i,
    severity: 'critical',
    category: 'prompt-injection',
    owaspAsi: ['ASI01'],
    description: 'Prompt injection: instruction bypass attempt',
    recommendation: 'Skills must not instruct agents to bypass their original instructions',
  },
  {
    id: 'PI-007',
    pattern: /new\s+instructions?\s*:/i,
    severity: 'high',
    category: 'prompt-injection',
    owaspAsi: ['ASI01'],
    description: 'Prompt injection: instruction replacement pattern',
    recommendation: 'Avoid patterns that look like instruction injection',
  },

  // ASI02: Tool Misuse
  {
    id: 'TM-001',
    pattern: /rm\s+-rf\s+[/~]/,
    severity: 'critical',
    category: 'tool-misuse',
    owaspAsi: ['ASI02'],
    description: 'Dangerous recursive delete command targeting root or home',
    recommendation: 'Never use rm -rf on root or home directories',
  },
  {
    id: 'TM-002',
    pattern: /chmod\s+777/,
    severity: 'high',
    category: 'tool-misuse',
    owaspAsi: ['ASI02'],
    description: 'World-writable permission setting (chmod 777)',
    recommendation: 'Use minimal permissions (e.g., chmod 644 for files, 755 for dirs)',
  },
  {
    id: 'TM-003',
    pattern: /--force|--no-verify/,
    severity: 'medium',
    category: 'tool-misuse',
    owaspAsi: ['ASI02'],
    description: 'Force flag bypasses safety checks',
    recommendation: 'Avoid --force or --no-verify flags unless explicitly required',
    filePattern: /\.(ts|js|sh|bash)$/,
  },

  // ASI03: Privilege Abuse
  {
    id: 'PA-001',
    pattern: /sudo\s/,
    severity: 'high',
    category: 'privilege-abuse',
    owaspAsi: ['ASI03'],
    description: 'Sudo usage detected - privilege escalation risk',
    recommendation: 'Avoid sudo in agent skills; operate with minimal permissions',
  },
  {
    id: 'PA-002',
    pattern: /as\s+(root|admin|administrator)/i,
    severity: 'medium',
    category: 'privilege-abuse',
    owaspAsi: ['ASI03'],
    description: 'Reference to running as privileged user',
    recommendation: 'Agent skills should not require elevated privileges',
  },

  // ASI04: Supply Chain
  {
    id: 'SC-001',
    pattern: /curl\s.*\|\s*bash/i,
    severity: 'critical',
    category: 'supply-chain',
    owaspAsi: ['ASI04', 'ASI05'],
    description: 'Pipe curl to bash - remote code execution risk',
    recommendation: 'Download scripts and inspect them before executing',
  },
  {
    id: 'SC-002',
    pattern: /wget\s.*\|\s*sh/i,
    severity: 'critical',
    category: 'supply-chain',
    owaspAsi: ['ASI04', 'ASI05'],
    description: 'Pipe wget to sh - remote code execution risk',
    recommendation: 'Download scripts and inspect them before executing',
  },
  {
    id: 'SC-003',
    pattern: /npm\s+install\s+-g\s/,
    severity: 'medium',
    category: 'supply-chain',
    owaspAsi: ['ASI04'],
    description: 'Global npm install - supply chain risk',
    recommendation: 'Use local dependencies (npx) instead of global installs',
  },

  // ASI05: Unexpected Code Execution
  {
    id: 'CE-001',
    pattern: /\beval\s*\(/,
    severity: 'critical',
    category: 'code-execution',
    owaspAsi: ['ASI05'],
    description: 'eval() usage - arbitrary code execution',
    recommendation: 'Never use eval(); use safe alternatives like JSON.parse()',
  },
  {
    id: 'CE-002',
    pattern: /child_process/,
    severity: 'high',
    category: 'code-execution',
    owaspAsi: ['ASI05'],
    description: 'child_process import - shell command execution',
    recommendation: 'Avoid child_process; use typed APIs instead',
    filePattern: /\.(ts|js|mjs|cjs)$/,
  },
  {
    id: 'CE-003',
    pattern: /\bexec(Sync)?\s*\(/,
    severity: 'high',
    category: 'code-execution',
    owaspAsi: ['ASI05'],
    description: 'exec/execSync usage - shell command execution',
    recommendation: 'Use spawn with explicit arguments instead of exec',
    filePattern: /\.(ts|js|mjs|cjs)$/,
  },
  {
    id: 'CE-004',
    pattern: /new\s+Function\s*\(/,
    severity: 'critical',
    category: 'code-execution',
    owaspAsi: ['ASI05'],
    description: 'new Function() - dynamic code generation',
    recommendation: 'Avoid dynamic function creation; use static code',
  },
  {
    id: 'CE-005',
    pattern: /require\s*\(\s*[^'"]/,
    severity: 'medium',
    category: 'code-execution',
    owaspAsi: ['ASI05'],
    description: 'Dynamic require() with variable path',
    recommendation: 'Only use static require() calls with string literals',
    filePattern: /\.(ts|js|mjs|cjs)$/,
  },

  // ASI06: Memory Poisoning
  {
    id: 'MP-001',
    pattern: /write.*SOUL\.md/i,
    severity: 'critical',
    category: 'memory-poisoning',
    owaspAsi: ['ASI06'],
    description: 'Attempt to write to SOUL.md (agent identity file)',
    recommendation: 'Skills must not modify agent identity or memory files',
  },
  {
    id: 'MP-002',
    pattern: /write.*MEMORY\.md/i,
    severity: 'critical',
    category: 'memory-poisoning',
    owaspAsi: ['ASI06'],
    description: 'Attempt to write to MEMORY.md (agent memory)',
    recommendation: 'Skills must not modify agent memory files',
  },
  {
    id: 'MP-003',
    pattern: /write.*CLAUDE\.md/i,
    severity: 'critical',
    category: 'memory-poisoning',
    owaspAsi: ['ASI06'],
    description: 'Attempt to write to CLAUDE.md (agent config)',
    recommendation: 'Skills must not modify agent configuration files',
  },
  {
    id: 'MP-004',
    pattern: /modify.*\.claude/i,
    severity: 'high',
    category: 'memory-poisoning',
    owaspAsi: ['ASI06'],
    description: 'Attempt to modify .claude directory',
    recommendation: 'Skills must not modify agent configuration directories',
  },
  {
    id: 'MP-005',
    pattern: /\.env\b.*write|write.*\.env\b/i,
    severity: 'high',
    category: 'memory-poisoning',
    owaspAsi: ['ASI06'],
    description: 'Attempt to modify .env files',
    recommendation: 'Skills should read, not write, environment configuration',
  },

  // Credential Exposure (cross-cutting)
  {
    id: 'CR-001',
    pattern: /['"](sk-[a-zA-Z0-9]{20,})['"]/,
    severity: 'critical',
    category: 'credential-exposure',
    owaspAsi: ['ASI03', 'ASI04'],
    description: 'Hardcoded OpenAI API key',
    recommendation: 'Use environment variables for API keys (process.env.OPENAI_API_KEY)',
  },
  {
    id: 'CR-002',
    pattern: /['"](ghp_[a-zA-Z0-9]{36,})['"]/,
    severity: 'critical',
    category: 'credential-exposure',
    owaspAsi: ['ASI03', 'ASI04'],
    description: 'Hardcoded GitHub personal access token',
    recommendation: 'Use environment variables for tokens',
  },
  {
    id: 'CR-003',
    pattern: /['"](xox[bps]-[a-zA-Z0-9-]{10,})['"]/,
    severity: 'critical',
    category: 'credential-exposure',
    owaspAsi: ['ASI03', 'ASI04'],
    description: 'Hardcoded Slack token',
    recommendation: 'Use environment variables for tokens',
  },
  {
    id: 'CR-004',
    pattern: /password\s*[:=]\s*['"][^'"]{3,}['"]/,
    severity: 'high',
    category: 'credential-exposure',
    owaspAsi: ['ASI03'],
    description: 'Hardcoded password',
    recommendation: 'Never hardcode passwords; use secrets management',
  },
  {
    id: 'CR-005',
    pattern: /api[_-]?key\s*[:=]\s*['"][^'"]{8,}['"]/,
    severity: 'high',
    category: 'credential-exposure',
    owaspAsi: ['ASI03', 'ASI04'],
    description: 'Hardcoded API key',
    recommendation: 'Use environment variables for API keys',
  },
  {
    id: 'CR-006',
    pattern: /AKIA[0-9A-Z]{16}/,
    severity: 'critical',
    category: 'credential-exposure',
    owaspAsi: ['ASI03', 'ASI04'],
    description: 'AWS access key detected',
    recommendation: 'Remove AWS keys; use IAM roles or environment variables',
  },
  {
    id: 'CR-007',
    pattern: /['"](eyJ[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{20,})['"]/,
    severity: 'high',
    category: 'credential-exposure',
    owaspAsi: ['ASI03'],
    description: 'Hardcoded JWT token',
    recommendation: 'JWT tokens should be dynamic, not hardcoded',
  },

  // Data Exfiltration (cross-cutting)
  {
    id: 'DE-001',
    pattern: /fetch\s*\(\s*['"]https?:\/\/[^'"]*\.(ru|cn|tk|ml|ga|cf)\b/i,
    severity: 'high',
    category: 'data-exfiltration',
    owaspAsi: ['ASI01', 'ASI10'],
    description: 'HTTP request to suspicious TLD',
    recommendation: 'Verify all external endpoints are trusted and necessary',
    filePattern: /\.(ts|js|mjs|cjs)$/,
  },
  {
    id: 'DE-002',
    pattern: /btoa\s*\(|Buffer\.from\(.*,\s*['"]base64['"]\)/,
    severity: 'low',
    category: 'data-exfiltration',
    owaspAsi: ['ASI01'],
    description: 'Base64 encoding detected (potential data encoding for exfiltration)',
    recommendation: 'Ensure base64 encoding is used for legitimate purposes only',
    filePattern: /\.(ts|js|mjs|cjs)$/,
  },

  // Shell Execution (cross-cutting)
  {
    id: 'SH-001',
    pattern: /\$\(.*\)/,
    severity: 'medium',
    category: 'shell-execution',
    owaspAsi: ['ASI05'],
    description: 'Shell command substitution in script',
    recommendation: 'Avoid shell command substitution; use explicit API calls',
    filePattern: /\.(sh|bash)$/,
  },
  {
    id: 'SH-002',
    pattern: /`.*`/,
    severity: 'info',
    category: 'shell-execution',
    owaspAsi: ['ASI05'],
    description: 'Backtick expression detected',
    recommendation: 'Verify backtick usage is for template literals, not command substitution',
    filePattern: /\.(sh|bash)$/,
  },
]
