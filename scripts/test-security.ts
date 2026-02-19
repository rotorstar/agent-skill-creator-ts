#!/usr/bin/env tsx
import { scanSkill } from '../packages/core/src/security/scanner.js'
import { generateAiBom } from '../packages/core/src/security/ai-bom-generator.js'

const skillPath = process.argv[2] ?? '/tmp/skill-test/api-health-monitor'

console.log(`\n=== Security Scan: ${skillPath} ===\n`)

// Run 2-layer scan (no LLM)
const report = await scanSkill(skillPath, {
  staticAnalysis: true,
  behavioralAnalysis: true,
  llmInspection: false,
})

console.log(`Risk Score: ${report.riskScore.score}/100 (${report.riskScore.level})`)
console.log(`Passes Validation: ${report.riskScore.passesValidation}`)
console.log(`Scan Duration: ${report.scanDuration}ms`)
console.log()

// Layer results
console.log('Layer Results:')
console.log(`  Static:     ${report.layerResults.static.findingsCount} findings (${report.layerResults.static.duration}ms)`)
console.log(`  Behavioral: ${report.layerResults.behavioral.findingsCount} findings (${report.layerResults.behavioral.duration}ms)`)
console.log(`  LLM:        ${report.layerResults.llm.scanned ? report.layerResults.llm.findingsCount + ' findings' : 'skipped'}`)
console.log()

// OWASP ASI Coverage
console.log('OWASP ASI Coverage:')
for (const cov of report.owaspCoverage) {
  const icon = cov.status === 'pass' ? 'OK' : cov.status === 'fail' ? 'FAIL' : cov.status === 'warning' ? 'WARN' : 'N/A'
  console.log(`  ${cov.id} [${icon}] ${cov.threat} (${cov.findings} findings)`)
}
console.log()

// Findings
if (report.findings.length > 0) {
  console.log(`Findings (${report.findings.length}):`)
  for (const f of report.findings) {
    console.log(`  [${f.severity.toUpperCase()}] ${f.file}${f.line ? ':' + f.line : ''} - ${f.description}`)
    if (f.evidence) console.log(`    Evidence: ${f.evidence}`)
  }
} else {
  console.log('No findings.')
}

// Generate AI-BOM
console.log('\n=== AI-BOM Generation ===\n')
const bom = generateAiBom(skillPath, report)
console.log(`Format: ${bom.bomFormat} v${bom.specVersion}`)
console.log(`Components: ${bom.components.length}`)
console.log(`Vulnerabilities: ${bom.vulnerabilities.length}`)
console.log()
for (const comp of bom.components) {
  console.log(`  [${comp.type}] ${comp.name} (SHA-256: ${comp.hashes[0]?.value.slice(0, 12)}...)`)
}
console.log()
console.log('Properties:')
for (const [key, value] of Object.entries(bom.properties)) {
  console.log(`  ${key}: ${value}`)
}
