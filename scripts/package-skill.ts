#!/usr/bin/env tsx
/**
 * Agent-executable: Package a skill for distribution.
 * Usage: tsx scripts/package-skill.ts <skill-path> [--output /path] [--platform claude-code]
 */
import { packageSkill } from '../packages/core/src/packager/package-skill.js'

const args = process.argv.slice(2)
const skillPath = args[0]

if (!skillPath) {
  console.error('Usage: tsx scripts/package-skill.ts <skill-path> [--output /path] [--platform claude-code]')
  process.exit(1)
}

function getFlag(flag: string): string | undefined {
  const idx = args.indexOf(flag)
  if (idx === -1 || idx + 1 >= args.length) return undefined
  return args[idx + 1]
}

const outputDir = getFlag('--output')
const platform = (getFlag('--platform') ?? 'generic') as 'claude-code' | 'openclaw' | 'generic'

console.log(`Packaging: ${skillPath}`)
console.log(`Platform: ${platform}`)
if (outputDir) console.log(`Output: ${outputDir}`)
console.log()

const result = await packageSkill(skillPath, {
  outputDir,
  platform,
  runScan: true,
  includeAiBom: true,
})

console.log(`Package: ${result.packagePath}`)
console.log(`Size: ${(result.totalSize / 1024).toFixed(1)} KB`)
console.log(`Files: ${result.files.length}`)
console.log(`Validation: ${result.passesValidation ? 'PASSED' : 'FAILED'}`)
console.log()

console.log('Contents:')
for (const file of result.files) {
  console.log(`  ${file}`)
}

if (result.securityReport) {
  console.log(`\nSecurity: ${result.securityReport.riskScore.level} (${result.securityReport.findings.length} findings)`)
}

if (result.aiBom) {
  console.log(`AI-BOM: ${result.aiBom.components.length} components`)
}

process.exit(result.passesValidation ? 0 : 1)
