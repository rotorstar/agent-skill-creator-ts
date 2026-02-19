import { defineCommand } from 'citty'
import { validateSkill } from '@skill-creator/core/validator'

export default defineCommand({
  meta: {
    name: 'validate',
    description: 'Validate a skill against agentskills.io spec',
  },
  args: {
    path: {
      type: 'positional',
      description: 'Path to skill directory',
      required: true,
    },
    strict: {
      type: 'boolean',
      description: 'Enable strict validation',
      default: false,
    },
    json: {
      type: 'boolean',
      description: 'Output as JSON',
      default: false,
    },
  },
  async run({ args }) {
    const result = validateSkill(args.path, args.strict)

    if (args.json) {
      console.log(JSON.stringify(result, null, 2))
    } else {
      console.log(`\nValidating: ${args.path}${args.strict ? ' (strict)' : ''}`)
      console.log(`Valid: ${result.valid}`)
      console.log(`Name: ${result.skillName}`)
      console.log()

      console.log('Structure:')
      console.log(`  SKILL.md:     ${result.structure.hasSkillMd ? 'yes' : 'MISSING'}`)
      console.log(`  scripts/:     ${result.structure.hasScripts ? 'yes' : 'no'}`)
      console.log(`  references/:  ${result.structure.hasReferences ? 'yes' : 'no'}`)
      console.log(`  HEARTBEAT.md: ${result.structure.hasHeartbeat ? 'yes' : 'no'}`)
      console.log()

      console.log('Progressive Disclosure:')
      console.log(`  Lines:  ${result.progressiveDisclosure.skillMdLines} / 500`)
      console.log(`  Tokens: ${result.progressiveDisclosure.skillMdTokenEstimate} / 5000`)

      if (result.errors.length > 0) {
        console.log('\nErrors:')
        for (const e of result.errors) console.log(`  - ${e}`)
      }
      if (result.warnings.length > 0) {
        console.log('\nWarnings:')
        for (const w of result.warnings) console.log(`  - ${w}`)
      }
      if (result.errors.length === 0 && result.warnings.length === 0) {
        console.log('\nNo issues found.')
      }
    }

    process.exit(result.valid ? 0 : 1)
  },
})
