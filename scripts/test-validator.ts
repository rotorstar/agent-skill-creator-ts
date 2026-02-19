#!/usr/bin/env tsx
import { validateSkill } from '../packages/core/src/validator/validate-skill.js'

const skillPath = process.argv[2] ?? '/tmp/skill-test/api-health-monitor'

console.log(`Validating skill: ${skillPath}\n`)
const result = validateSkill(skillPath, false)

console.log('Valid:', result.valid)
console.log('Name:', result.skillName)
console.log()
console.log('Structure:')
console.log('  SKILL.md:', result.structure.hasSkillMd)
console.log('  scripts/:', result.structure.hasScripts)
console.log('  HEARTBEAT.md:', result.structure.hasHeartbeat)
console.log()
console.log('Progressive Disclosure:')
console.log('  Lines:', result.progressiveDisclosure.skillMdLines, '/ 500')
console.log('  Tokens:', result.progressiveDisclosure.skillMdTokenEstimate, '/ 5000')
console.log()
if (result.errors.length > 0) {
  console.log('Errors:')
  result.errors.forEach((e) => console.log('  -', e))
}
if (result.warnings.length > 0) {
  console.log('Warnings:')
  result.warnings.forEach((w) => console.log('  -', w))
}
if (result.errors.length === 0 && result.warnings.length === 0) {
  console.log('No issues found.')
}
