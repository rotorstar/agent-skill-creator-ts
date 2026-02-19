#!/usr/bin/env tsx
import { packageSkill } from '../packages/core/src/packager/package-skill.js'

const skillPath = process.argv[2] ?? '/tmp/skill-test/api-health-monitor'
const outputDir = '/tmp/skill-test'

console.log(`\n=== Packaging Skill: ${skillPath} ===\n`)

const result = await packageSkill(skillPath, {
  outputDir,
  runScan: true,
  includeAiBom: true,
  platform: 'claude-code',
})

console.log(`Package: ${result.packagePath}`)
console.log(`Total Size: ${(result.totalSize / 1024).toFixed(1)} KB`)
console.log(`Files: ${result.files.length}`)
console.log(`Passes Validation: ${result.passesValidation}`)
console.log()

console.log('Files:')
for (const file of result.files) {
  console.log(`  ${file}`)
}

if (result.securityReport) {
  console.log(`\nSecurity: ${result.securityReport.riskScore.level} (${result.securityReport.findings.length} findings)`)
}

if (result.aiBom) {
  console.log(`AI-BOM: ${result.aiBom.components.length} components, ${result.aiBom.vulnerabilities.length} vulnerabilities`)
}
