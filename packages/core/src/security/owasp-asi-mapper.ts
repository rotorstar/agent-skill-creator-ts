import type { SecurityFinding, OwaspAsiCoverage, OwaspAsi } from '../schemas/security-report'

interface ScanConfig {
  staticAnalysis: boolean
  behavioralAnalysis: boolean
  llmInspection: boolean
}

/** OWASP ASI01-10 threat descriptions */
const OWASP_ASI_THREATS: Record<OwaspAsi, string> = {
  ASI01: 'Prompt Injection / Goal Hijacking',
  ASI02: 'Tool Misuse',
  ASI03: 'Identity & Privilege Abuse',
  ASI04: 'Supply Chain Risks',
  ASI05: 'Unexpected Code Execution',
  ASI06: 'Memory Poisoning',
  ASI07: 'Insecure Inter-Agent Communication',
  ASI08: 'Cascading Failures',
  ASI09: 'Human-Agent Trust Exploitation',
  ASI10: 'Rogue Agents',
}

/** Which layers cover which OWASP ASI categories */
const LAYER_COVERAGE: Record<string, OwaspAsi[]> = {
  static: ['ASI01', 'ASI02', 'ASI03', 'ASI04', 'ASI05', 'ASI06'],
  behavioral: ['ASI02', 'ASI05', 'ASI07', 'ASI08', 'ASI10'],
  llm: ['ASI01', 'ASI09', 'ASI10'],
}

/**
 * Map security findings to OWASP ASI01-10 coverage report.
 * Returns a coverage entry for each ASI category showing scan status and findings.
 */
export function mapToOwaspAsi(
  findings: SecurityFinding[],
  config: ScanConfig,
): OwaspAsiCoverage[] {
  const asiIds: OwaspAsi[] = [
    'ASI01', 'ASI02', 'ASI03', 'ASI04', 'ASI05',
    'ASI06', 'ASI07', 'ASI08', 'ASI09', 'ASI10',
  ]

  return asiIds.map((id) => {
    // Determine if this ASI was scanned by any active layer
    const scanned = isAsiScanned(id, config)

    // Count findings mapped to this ASI
    const relatedFindings = findings.filter((f) => f.owaspAsi.includes(id))
    const findingsCount = relatedFindings.length

    // Determine status
    let status: OwaspAsiCoverage['status']
    if (!scanned) {
      status = 'not-applicable'
    } else if (relatedFindings.some((f) => f.severity === 'critical' || f.severity === 'high')) {
      status = 'fail'
    } else if (findingsCount > 0) {
      status = 'warning'
    } else {
      status = 'pass'
    }

    return {
      id,
      threat: OWASP_ASI_THREATS[id],
      scanned,
      findings: findingsCount,
      status,
    }
  })
}

function isAsiScanned(id: OwaspAsi, config: ScanConfig): boolean {
  if (config.staticAnalysis && LAYER_COVERAGE['static']?.includes(id)) return true
  if (config.behavioralAnalysis && LAYER_COVERAGE['behavioral']?.includes(id)) return true
  if (config.llmInspection && LAYER_COVERAGE['llm']?.includes(id)) return true
  return false
}
