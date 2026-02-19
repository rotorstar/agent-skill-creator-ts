#!/usr/bin/env tsx
/**
 * Agent-executable: Validate a skill against agentskills.io spec.
 * Usage: tsx scripts/validate-skill.ts <skill-path> [--strict]
 */
import { validateSkill } from '../packages/core/src/validator/validate-skill.js'

const skillPath = process.argv[2]
const strict = process.argv.includes('--strict')

if (!skillPath) {
  console.error('Usage: tsx scripts/validate-skill.ts <skill-path> [--strict]')
  process.exit(1)
}

console.log(`Validating: ${skillPath}${strict ? ' (strict mode)' : ''}`)
console.log()

const result = validateSkill(skillPath, strict)

console.log(`Valid: ${result.valid}`)
console.log(`Name: ${result.skillName}`)
console.log()

console.log('Structure:')
console.log(`  SKILL.md:     ${result.structure.hasSkillMd ? 'yes' : 'MISSING'}`)
console.log(`  scripts/:     ${result.structure.hasScripts ? 'yes' : 'no'}`)
console.log(`  references/:  ${result.structure.hasReferences ? 'yes' : 'no'}`)
console.log(`  assets/:      ${result.structure.hasAssets ? 'yes' : 'no'}`)
console.log(`  HEARTBEAT.md: ${result.structure.hasHeartbeat ? 'yes' : 'no'}`)
console.log()

console.log('Progressive Disclosure:')
console.log(`  Lines:  ${result.progressiveDisclosure.skillMdLines} / 500${result.progressiveDisclosure.exceedsLineLimit ? ' EXCEEDED' : ''}`)
console.log(`  Tokens: ${result.progressiveDisclosure.skillMdTokenEstimate} / 5000${result.progressiveDisclosure.exceedsTokenLimit ? ' EXCEEDED' : ''}`)
console.log()

if (result.frontmatter.frontmatter) {
  console.log('Frontmatter:')
  console.log(`  name:          ${result.frontmatter.frontmatter.name}`)
  console.log(`  description:   ${result.frontmatter.frontmatter.description.slice(0, 80)}...`)
  if (result.frontmatter.frontmatter.license) console.log(`  license:       ${result.frontmatter.frontmatter.license}`)
  if (result.frontmatter.frontmatter.compatibility) console.log(`  compatibility: ${result.frontmatter.frontmatter.compatibility}`)
  console.log()
}

if (result.errors.length > 0) {
  console.log('Errors:')
  for (const e of result.errors) console.log(`  - ${e}`)
}
if (result.warnings.length > 0) {
  console.log('Warnings:')
  for (const w of result.warnings) console.log(`  - ${w}`)
}
if (result.errors.length === 0 && result.warnings.length === 0) {
  console.log('No issues found.')
}

process.exit(result.valid ? 0 : 1)
