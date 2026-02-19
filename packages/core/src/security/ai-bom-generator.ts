import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, basename, relative, extname } from 'node:path'
import { createHash, randomUUID } from 'node:crypto'
import type { AiBom, AiBomComponent, AiBomVulnerability } from '../schemas/ai-bom'
import type { SecurityReport, SecurityFinding } from '../schemas/security-report'

const GENERATOR_NAME = 'agent-skill-creator-ts'
const GENERATOR_VERSION = '1.0.0'

/**
 * Generate CycloneDX AI-BOM for a scanned skill.
 * Creates a machine-readable inventory of all skill components,
 * dependencies, and security findings.
 */
export function generateAiBom(
  skillPath: string,
  securityReport?: SecurityReport,
): AiBom {
  const skillName = basename(skillPath)

  // Collect components
  const components = collectComponents(skillPath, skillName)

  // Map security findings to vulnerabilities
  const vulnerabilities: AiBomVulnerability[] = securityReport
    ? mapFindingsToVulnerabilities(securityReport.findings)
    : []

  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.6',
    version: 1,
    serialNumber: `urn:uuid:${randomUUID()}`,
    metadata: {
      timestamp: new Date().toISOString(),
      tools: [
        {
          name: GENERATOR_NAME,
          version: GENERATOR_VERSION,
        },
      ],
      component: {
        type: 'application',
        name: skillName,
        version: '1.0.0',
      },
    },
    components,
    vulnerabilities,
    properties: {
      'ai-bom:skill-format': 'agentskills.io',
      'ai-bom:scan-layers': securityReport
        ? [
            securityReport.layerResults.static.scanned && 'static',
            securityReport.layerResults.behavioral.scanned && 'behavioral',
            securityReport.layerResults.llm.scanned && 'llm',
          ]
            .filter(Boolean)
            .join(',')
        : 'none',
      'ai-bom:risk-level': securityReport?.riskScore.level ?? 'unknown',
    },
  }
}

function collectComponents(skillPath: string, skillName: string): AiBomComponent[] {
  const components: AiBomComponent[] = []

  if (!existsSync(skillPath)) return components

  // Root skill component
  const skillMdPath = join(skillPath, 'SKILL.md')
  if (existsSync(skillMdPath)) {
    const content = readFileSync(skillMdPath, 'utf-8')
    components.push({
      type: 'skill',
      name: skillName,
      version: '1.0.0',
      description: extractDescription(content),
      licenses: extractLicenses(content),
      hashes: [
        {
          algorithm: 'SHA-256',
          value: sha256(content),
        },
      ],
      properties: {
        'file': 'SKILL.md',
        'size': String(Buffer.byteLength(content, 'utf-8')),
      },
    })
  }

  // Scripts
  const scriptsDir = join(skillPath, 'scripts')
  if (existsSync(scriptsDir)) {
    const scripts = readdirSync(scriptsDir)
    for (const script of scripts) {
      const fullPath = join(scriptsDir, script)
      const stat = statSync(fullPath)
      if (!stat.isFile()) continue

      const content = readFileSync(fullPath, 'utf-8')
      components.push({
        type: 'script',
        name: script,
        description: `Script: ${script}`,
        licenses: [],
        hashes: [
          {
            algorithm: 'SHA-256',
            value: sha256(content),
          },
        ],
        properties: {
          'file': `scripts/${script}`,
          'size': String(stat.size),
          'language': extToLanguage(extname(script)),
        },
      })
    }
  }

  // References
  const refsDir = join(skillPath, 'references')
  if (existsSync(refsDir)) {
    const refs = readdirSync(refsDir)
    for (const ref of refs) {
      const fullPath = join(refsDir, ref)
      const stat = statSync(fullPath)
      if (!stat.isFile()) continue

      const content = readFileSync(fullPath, 'utf-8')
      components.push({
        type: 'reference',
        name: ref,
        description: `Reference: ${ref}`,
        licenses: [],
        hashes: [
          {
            algorithm: 'SHA-256',
            value: sha256(content),
          },
        ],
        properties: {
          'file': `references/${ref}`,
          'size': String(stat.size),
        },
      })
    }
  }

  // HEARTBEAT.md
  const heartbeatPath = join(skillPath, 'HEARTBEAT.md')
  if (existsSync(heartbeatPath)) {
    const content = readFileSync(heartbeatPath, 'utf-8')
    components.push({
      type: 'skill',
      name: 'HEARTBEAT.md',
      description: 'Heartbeat/Cron configuration for autonomous execution',
      licenses: [],
      hashes: [
        {
          algorithm: 'SHA-256',
          value: sha256(content),
        },
      ],
      properties: {
        'file': 'HEARTBEAT.md',
        'size': String(Buffer.byteLength(content, 'utf-8')),
      },
    })
  }

  return components
}

function mapFindingsToVulnerabilities(findings: SecurityFinding[]): AiBomVulnerability[] {
  return findings
    .filter((f) => f.severity !== 'info')
    .map((finding) => ({
      id: finding.id,
      source: 'skill-creator-scan',
      ratings: [
        {
          severity: finding.severity,
          method: finding.owaspAsi.length > 0 ? 'OWASP-ASI' : 'custom',
        },
      ],
      description: finding.description,
      recommendation: finding.recommendation,
      affects: [
        {
          ref: finding.file,
        },
      ],
    }))
}

function extractDescription(skillMdContent: string): string {
  const match = skillMdContent.match(/^description:\s*(.+)$/m)
  return match?.[1]?.trim() ?? ''
}

function extractLicenses(skillMdContent: string): string[] {
  const match = skillMdContent.match(/^license:\s*(.+)$/m)
  if (match?.[1]) return [match[1].trim()]
  return []
}

function sha256(content: string): string {
  return createHash('sha256').update(content, 'utf-8').digest('hex')
}

function extToLanguage(ext: string): string {
  const map: Record<string, string> = {
    '.ts': 'TypeScript',
    '.js': 'JavaScript',
    '.py': 'Python',
    '.sh': 'Shell',
    '.bash': 'Bash',
    '.md': 'Markdown',
  }
  return map[ext] ?? 'Unknown'
}
