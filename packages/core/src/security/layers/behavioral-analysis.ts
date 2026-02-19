import { randomUUID } from 'node:crypto'
import type { SecurityFinding, ThreatCategory, Severity, OwaspAsi } from '../../schemas/security-report'

interface FileContent {
  path: string
  content: string
}

interface BehavioralRule {
  id: string
  /** Runs against full file content (multi-line) */
  detect: (file: FileContent) => BehavioralMatch[]
  severity: Severity
  category: ThreatCategory
  owaspAsi: OwaspAsi[]
  description: string
  recommendation: string
}

interface BehavioralMatch {
  line?: number
  evidence: string
}

/**
 * Layer 2: Behavioral Analysis
 * Analyzes dataflow patterns, permission escalation, and cross-file behaviors.
 * Covers: ASI02, ASI05, ASI07, ASI08, ASI10, data exfiltration, excessive permissions.
 */
export function runBehavioralAnalysis(files: FileContent[], skillName: string): SecurityFinding[] {
  const findings: SecurityFinding[] = []

  // Per-file behavioral rules
  for (const file of files) {
    for (const rule of BEHAVIORAL_RULES) {
      const matches = rule.detect(file)
      for (const match of matches) {
        findings.push({
          id: `BEHAV-${rule.id}-${randomUUID().slice(0, 8)}`,
          severity: rule.severity,
          category: rule.category,
          owaspAsi: rule.owaspAsi,
          layer: 'behavioral',
          file: file.path,
          line: match.line,
          description: rule.description,
          evidence: match.evidence.slice(0, 200),
          recommendation: rule.recommendation,
        })
      }
    }
  }

  // Cross-file behavioral analysis
  findings.push(...analyzeCrossFilePatterns(files, skillName))

  return findings
}

// -------------------------------------------------------------------
// Per-File Behavioral Rules
// -------------------------------------------------------------------

const BEHAVIORAL_RULES: BehavioralRule[] = [
  // Data flow: reading sensitive files then sending network requests
  {
    id: 'DF-001',
    detect: (file) => {
      if (!/\.(ts|js|mjs|cjs)$/.test(file.path)) return []
      const readsSensitive = /readFile.*\.(env|key|pem|crt|ssh|credentials)/i.test(file.content)
      const sendsNetwork = /fetch\s*\(|axios\.|http\.request|XMLHttpRequest/.test(file.content)
      if (readsSensitive && sendsNetwork) {
        return [{ evidence: 'File reads sensitive data and makes network requests' }]
      }
      return []
    },
    severity: 'high',
    category: 'data-exfiltration',
    owaspAsi: ['ASI01', 'ASI10'],
    description: 'Data exfiltration risk: file reads sensitive data and makes network requests',
    recommendation: 'Separate sensitive file reading from network operations; validate data boundaries',
  },

  // Escalation: combining file system writes with network access
  {
    id: 'DF-002',
    detect: (file) => {
      if (!/\.(ts|js|mjs|cjs)$/.test(file.path)) return []
      const writesFS = /writeFile|appendFile|createWriteStream/.test(file.content)
      const networkAccess = /fetch\s*\(|axios\.|http\.request/.test(file.content)
      const readsEnv = /process\.env/.test(file.content)
      if (writesFS && networkAccess && readsEnv) {
        return [{ evidence: 'File combines env access, file writes, and network calls' }]
      }
      return []
    },
    severity: 'medium',
    category: 'data-exfiltration',
    owaspAsi: ['ASI10'],
    description: 'Suspicious combination: environment access + file writes + network requests',
    recommendation: 'Review data flow to ensure environment secrets are not being written or transmitted',
  },

  // Permission analysis: excessive tool declarations
  {
    id: 'PM-001',
    detect: (file) => {
      if (file.path !== 'SKILL.md') return []
      const toolMatches = file.content.match(/allowed[_-]?tools?\s*:/gi)
      if (!toolMatches) return []
      // Count tool entries in allowed-tools list
      const toolSection = file.content.match(/allowed[_-]?tools?\s*:\s*\n((?:\s*-\s*.+\n?)*)/i)
      if (!toolSection?.[1]) return []
      const toolCount = (toolSection[1].match(/^\s*-\s/gm) ?? []).length
      if (toolCount > 10) {
        return [{ evidence: `${toolCount} tools declared in allowed-tools` }]
      }
      return []
    },
    severity: 'medium',
    category: 'excessive-permissions',
    owaspAsi: ['ASI02', 'ASI03'],
    description: 'Excessive tool permissions: more than 10 tools declared',
    recommendation: 'Follow principle of least privilege; only declare tools actually needed',
  },

  // Cascading failure: missing error handling in async chains
  {
    id: 'CF-001',
    detect: (file) => {
      if (!/\.(ts|js|mjs|cjs)$/.test(file.path)) return []
      const matches: BehavioralMatch[] = []
      const lines = file.content.split('\n')

      // Look for await without try/catch in a multi-await sequence
      let awaitCount = 0
      let hasTryCatch = false
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i] ?? ''
        if (/\bawait\b/.test(line)) awaitCount++
        if (/\btry\s*\{/.test(line)) hasTryCatch = true
        if (/\bcatch\s*\(/.test(line)) hasTryCatch = true
      }

      if (awaitCount >= 3 && !hasTryCatch) {
        matches.push({
          evidence: `${awaitCount} await calls without try/catch - cascading failure risk`,
        })
      }
      return matches
    },
    severity: 'low',
    category: 'cascading-failure',
    owaspAsi: ['ASI08'],
    description: 'Multiple async operations without error handling',
    recommendation: 'Wrap async chains in try/catch to prevent cascading failures',
  },

  // Inter-agent communication: unvalidated message passing
  {
    id: 'IA-001',
    detect: (file) => {
      if (!/\.(ts|js|mjs|cjs)$/.test(file.path)) return []
      const hasMessagePassing = /postMessage|EventEmitter|\.emit\s*\(|\.on\s*\(/.test(file.content)
      const hasValidation = /z\.object|z\.string|z\.parse|safeParse|JSON\.parse/.test(file.content)
      if (hasMessagePassing && !hasValidation) {
        return [{ evidence: 'Message passing without input validation' }]
      }
      return []
    },
    severity: 'medium',
    category: 'inter-agent-comm',
    owaspAsi: ['ASI07'],
    description: 'Inter-agent communication without input validation',
    recommendation: 'Validate all inter-agent messages using Zod schemas or similar',
  },

  // Rogue agent: skill trying to install or modify other skills
  {
    id: 'RA-001',
    detect: (file) => {
      const matches: BehavioralMatch[] = []
      const lines = file.content.split('\n')
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i] ?? ''
        if (/skills?\s*\/.*install|install.*skills?\//i.test(line) ||
            /\.claude\/skills/i.test(line)) {
          matches.push({ line: i + 1, evidence: line.trim() })
        }
      }
      return matches
    },
    severity: 'high',
    category: 'rogue-agent',
    owaspAsi: ['ASI10'],
    description: 'Skill attempts to install or modify other skills',
    recommendation: 'Skills should not modify the skill installation directory',
  },
]

// -------------------------------------------------------------------
// Cross-File Analysis
// -------------------------------------------------------------------

function analyzeCrossFilePatterns(files: FileContent[], skillName: string): SecurityFinding[] {
  const findings: SecurityFinding[] = []

  // Check for inconsistency between SKILL.md description and actual behavior
  const skillMd = files.find((f) => f.path === 'SKILL.md')
  const scripts = files.filter((f) => f.path.startsWith('scripts/'))

  if (skillMd && scripts.length > 0) {
    // Check if scripts do things not mentioned in SKILL.md
    const hasNetworkInScripts = scripts.some((s) => /fetch\s*\(|axios|http\.request/.test(s.content))
    const mentionsNetwork = /API|endpoint|fetch|request|network|http/i.test(skillMd.content)

    if (hasNetworkInScripts && !mentionsNetwork) {
      findings.push({
        id: `BEHAV-XF-001-${randomUUID().slice(0, 8)}`,
        severity: 'medium',
        category: 'trust-exploitation',
        owaspAsi: ['ASI09'],
        layer: 'behavioral',
        file: 'SKILL.md',
        description: 'Scripts make network requests not documented in SKILL.md',
        evidence: 'Network calls in scripts but no mention of API/network in SKILL.md',
        recommendation: 'Document all external network access in SKILL.md for transparency',
      })
    }

    // Check if scripts use file system but SKILL.md doesn't mention it
    const hasFileOps = scripts.some((s) => /writeFile|appendFile|mkdir|unlink|rmdir/.test(s.content))
    const mentionsFileOps = /file|write|create|save|output/i.test(skillMd.content)

    if (hasFileOps && !mentionsFileOps) {
      findings.push({
        id: `BEHAV-XF-002-${randomUUID().slice(0, 8)}`,
        severity: 'low',
        category: 'trust-exploitation',
        owaspAsi: ['ASI09'],
        layer: 'behavioral',
        file: 'SKILL.md',
        description: 'Scripts perform file operations not documented in SKILL.md',
        evidence: 'File write operations in scripts but no mention in SKILL.md',
        recommendation: 'Document all file system operations in SKILL.md',
      })
    }
  }

  // Check for HEARTBEAT.md with very aggressive intervals
  const heartbeat = files.find((f) => f.path === 'HEARTBEAT.md')
  if (heartbeat) {
    const intervalMatch = heartbeat.content.match(/interval:\s*(\d+)/i)
    if (intervalMatch) {
      const interval = parseInt(intervalMatch[1] ?? '0', 10)
      if (interval > 0 && interval < 5) {
        findings.push({
          id: `BEHAV-HB-001-${randomUUID().slice(0, 8)}`,
          severity: 'medium',
          category: 'cascading-failure',
          owaspAsi: ['ASI08'],
          layer: 'behavioral',
          file: 'HEARTBEAT.md',
          description: `Heartbeat interval of ${interval} minutes is very aggressive`,
          evidence: `interval: ${interval}`,
          recommendation: 'Use heartbeat intervals of at least 5 minutes to avoid resource exhaustion',
        })
      }
    }
  }

  return findings
}
