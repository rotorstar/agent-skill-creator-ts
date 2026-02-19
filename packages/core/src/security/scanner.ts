import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, basename, relative } from 'node:path'
import { randomUUID } from 'node:crypto'
import type { SecurityReport, SecurityFinding, ScanLayer, OwaspAsiCoverage } from '../schemas/security-report'
import { runStaticAnalysis } from './layers/static-analysis'
import { runBehavioralAnalysis } from './layers/behavioral-analysis'
import { mapToOwaspAsi } from './owasp-asi-mapper'

export interface ScanOptions {
  /** Enable Layer 1: Static Analysis (AST + Regex) - default: true */
  staticAnalysis?: boolean
  /** Enable Layer 2: Behavioral Analysis (Dataflow) - default: true */
  behavioralAnalysis?: boolean
  /** Enable Layer 3: LLM Inspection (Claude) - default: false, requires API key */
  llmInspection?: boolean
  /** Minimum severity to report */
  minSeverity?: 'critical' | 'high' | 'medium' | 'low' | 'info'
}

interface FileContent {
  path: string
  content: string
}

/**
 * 3-Layer Security Scanner for Agent Skills
 * Scans a skill directory against OWASP ASI01-10 threat model.
 */
export async function scanSkill(
  skillPath: string,
  options: ScanOptions = {},
): Promise<SecurityReport> {
  const startTime = Date.now()
  const skillName = basename(skillPath)

  const {
    staticAnalysis = true,
    behavioralAnalysis = true,
    llmInspection = false,
    minSeverity = 'info',
  } = options

  // Collect all skill files
  const files = collectFiles(skillPath)

  const allFindings: SecurityFinding[] = []

  // Layer 1: Static Analysis
  const staticStart = Date.now()
  let staticCount = 0
  if (staticAnalysis) {
    const staticFindings = runStaticAnalysis(files, skillName)
    staticCount = staticFindings.length
    allFindings.push(...staticFindings)
  }
  const staticDuration = Date.now() - staticStart

  // Layer 2: Behavioral Analysis
  const behavioralStart = Date.now()
  let behavioralCount = 0
  if (behavioralAnalysis) {
    const behavioralFindings = runBehavioralAnalysis(files, skillName)
    behavioralCount = behavioralFindings.length
    allFindings.push(...behavioralFindings)
  }
  const behavioralDuration = Date.now() - behavioralStart

  // Layer 3: LLM Inspection (stub - requires Claude API)
  const llmStart = Date.now()
  const llmCount = 0
  if (llmInspection) {
    // LLM inspection requires external API access
    // Will be implemented when Claude API integration is added
  }
  const llmDuration = Date.now() - llmStart

  // Filter by minimum severity
  const severityOrder = ['critical', 'high', 'medium', 'low', 'info'] as const
  const minIdx = severityOrder.indexOf(minSeverity)
  const filtered = allFindings.filter((f) => {
    const idx = severityOrder.indexOf(f.severity)
    return idx <= minIdx
  })

  // Map findings to OWASP ASI coverage
  const owaspCoverage = mapToOwaspAsi(filtered, { staticAnalysis, behavioralAnalysis, llmInspection })

  // Calculate risk score
  const riskScore = calculateRiskScore(filtered)

  const totalDuration = Date.now() - startTime

  return {
    skillName,
    skillPath,
    scanDate: new Date().toISOString(),
    scanDuration: totalDuration,
    findings: filtered,
    riskScore,
    owaspCoverage,
    layerResults: {
      static: {
        scanned: staticAnalysis,
        findingsCount: staticCount,
        duration: staticDuration,
      },
      behavioral: {
        scanned: behavioralAnalysis,
        findingsCount: behavioralCount,
        duration: behavioralDuration,
      },
      llm: {
        scanned: llmInspection,
        findingsCount: llmCount,
        duration: llmDuration,
      },
    },
  }
}

function collectFiles(dirPath: string, basePath?: string): FileContent[] {
  const base = basePath ?? dirPath
  const files: FileContent[] = []

  if (!existsSync(dirPath)) return files

  const entries = readdirSync(dirPath)
  for (const entry of entries) {
    const fullPath = join(dirPath, entry)
    const stat = statSync(fullPath)

    if (stat.isFile()) {
      const content = readFileSync(fullPath, 'utf-8')
      files.push({
        path: relative(base, fullPath),
        content,
      })
    } else if (stat.isDirectory() && entry !== 'node_modules' && entry !== '.git') {
      files.push(...collectFiles(fullPath, base))
    }
  }

  return files
}

function calculateRiskScore(findings: SecurityFinding[]): SecurityReport['riskScore'] {
  const weights = { critical: 25, high: 15, medium: 5, low: 2, info: 0 }
  let score = 0

  for (const finding of findings) {
    score += weights[finding.severity] ?? 0
  }

  // Cap at 100
  score = Math.min(score, 100)

  let level: SecurityReport['riskScore']['level']
  if (score === 0) level = 'safe'
  else if (score <= 10) level = 'low'
  else if (score <= 30) level = 'medium'
  else if (score <= 60) level = 'high'
  else level = 'critical'

  const hasCritical = findings.some((f) => f.severity === 'critical')
  const hasHigh = findings.some((f) => f.severity === 'high')

  return {
    score,
    level,
    passesValidation: !hasCritical && !hasHigh,
  }
}
