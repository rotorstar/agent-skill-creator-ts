#!/usr/bin/env tsx
/**
 * Agent-executable: Run 3-layer security scan on a skill.
 * Usage: tsx scripts/security-scan.ts <skill-path> [--json] [--min-severity medium]
 */
import { scanSkill } from '../packages/core/src/security/scanner.js'
import { generateAiBom } from '../packages/core/src/security/ai-bom-generator.js'

const args = process.argv.slice(2)
const skillPath = args[0]
const jsonOutput = args.includes('--json')
const minSeverity = (() => {
  const idx = args.indexOf('--min-severity')
  if (idx === -1 || idx + 1 >= args.length) return 'info' as const
  return (args[idx + 1] ?? 'info') as 'critical' | 'high' | 'medium' | 'low' | 'info'
})()

if (!skillPath) {
  console.error('Usage: tsx scripts/security-scan.ts <skill-path> [--json] [--min-severity medium]')
  process.exit(1)
}

const report = await scanSkill(skillPath, {
  staticAnalysis: true,
  behavioralAnalysis: true,
  llmInspection: false,
  minSeverity,
})

if (jsonOutput) {
  const bom = generateAiBom(skillPath, report)
  console.log(JSON.stringify({ report, aiBom: bom }, null, 2))
} else {
  console.log(`\nSecurity Scan: ${report.skillName}`)
  console.log(`Risk: ${report.riskScore.score}/100 (${report.riskScore.level})`)
  console.log(`Passes: ${report.riskScore.passesValidation}`)
  console.log(`Duration: ${report.scanDuration}ms`)
  console.log()

  console.log('Layers:')
  console.log(`  Static:     ${report.layerResults.static.findingsCount} findings`)
  console.log(`  Behavioral: ${report.layerResults.behavioral.findingsCount} findings`)
  console.log(`  LLM:        ${report.layerResults.llm.scanned ? report.layerResults.llm.findingsCount + ' findings' : 'skipped'}`)
  console.log()

  console.log('OWASP ASI Coverage:')
  for (const cov of report.owaspCoverage) {
    const icon = cov.status === 'pass' ? 'OK' : cov.status === 'fail' ? 'FAIL' : cov.status === 'warning' ? 'WARN' : 'N/A'
    console.log(`  ${cov.id} [${icon}] ${cov.threat} (${cov.findings} findings)`)
  }

  if (report.findings.length > 0) {
    console.log(`\nFindings (${report.findings.length}):`)
    for (const f of report.findings) {
      console.log(`  [${f.severity.toUpperCase()}] ${f.file}${f.line ? ':' + f.line : ''} - ${f.description}`)
    }
  } else {
    console.log('\nNo findings.')
  }
}

process.exit(report.riskScore.passesValidation ? 0 : 1)
