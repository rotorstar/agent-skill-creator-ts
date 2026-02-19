#!/usr/bin/env tsx
/**
 * Agent-executable: Initialize a new skill from description.
 * Usage: tsx scripts/init-skill.ts <name> --description "..." [--template reactive] [--output /path]
 */
import { runPipeline } from '../packages/core/src/generator/pipeline.js'
import type { SkillConfig } from '../packages/core/src/schemas/skill-config.js'

// Parse arguments
const args = process.argv.slice(2)
const name = args[0]

if (!name) {
  console.error('Usage: tsx scripts/init-skill.ts <name> --description "..." [--template reactive] [--output /path]')
  process.exit(1)
}

function getFlag(flag: string): string | undefined {
  const idx = args.indexOf(flag)
  if (idx === -1 || idx + 1 >= args.length) return undefined
  return args[idx + 1]
}

const description = getFlag('--description') ?? `A skill called ${name}`
const templateType = (getFlag('--template') ?? 'reactive') as SkillConfig['templateType']
const outputPath = getFlag('--output') ?? '/tmp/skill-output'

const config: SkillConfig = {
  name,
  userDescription: description,
  templateType,
  outputPath,
  platforms: ['claude-code'],
  autonomyMode: templateType === 'autonomous' ? 'proactive' : 'reactive',
}

console.log(`Creating skill: ${name}`)
console.log(`Template: ${templateType}`)
console.log(`Output: ${outputPath}`)
console.log()

const result = await runPipeline(config, (progress) => {
  const pct = progress.percentage?.toFixed(0) ?? '?'
  console.log(`  [${pct}%] Phase ${progress.phase}: ${progress.message}`)
})

console.log()
if (result.skillDirectory) {
  console.log(`Skill created: ${result.skillDirectory.root}`)
}
console.log(`Success: ${result.success}`)
console.log(`Duration: ${result.duration}ms`)
if (result.errors.length > 0) {
  console.log('Errors:')
  for (const e of result.errors) console.log(`  - ${e}`)
}
