import { defineCommand } from 'citty'
import * as p from '@clack/prompts'
import { runPipeline } from '@skill-creator/core/generator'
import { SkillConfigSchema, type TemplateType } from '@skill-creator/core/schemas'

const TEMPLATE_TYPES = ['reactive', 'autonomous', 'workflow', 'suite', 'mcp-integration', 'knowledge'] as const

export default defineCommand({
  meta: {
    name: 'init',
    description: 'Create a new agent skill interactively',
  },
  args: {
    name: {
      type: 'positional',
      description: 'Skill name (kebab-case)',
      required: false,
    },
    description: {
      type: 'string',
      description: 'Skill description',
      alias: 'd',
    },
    template: {
      type: 'enum',
      description: 'Template type',
      alias: 't',
      options: [...TEMPLATE_TYPES],
      default: 'reactive',
    },
    output: {
      type: 'string',
      description: 'Output directory',
      alias: 'o',
      default: '.',
    },
    'no-interactive': {
      type: 'boolean',
      description: 'Disable interactive prompts (CI mode)',
      default: false,
    },
  },
  async run({ args }) {
    const isInteractive = !args['no-interactive'] && !process.env['CI']

    let name = args.name
    let description = args.description
    let template = args.template as TemplateType
    let output = args.output ?? '.'

    if (isInteractive) {
      p.intro('skill-creator init')

      if (!name) {
        const nameResult = await p.text({
          message: 'Skill name (kebab-case):',
          placeholder: 'my-awesome-skill',
          validate: (v) => {
            if (!v) return 'Name is required'
            if (!/^[a-z][a-z0-9-]*[a-z0-9]$/.test(v)) return 'Must be kebab-case (e.g., my-skill)'
            return undefined
          },
        })
        if (p.isCancel(nameResult)) { p.cancel('Cancelled.'); process.exit(0) }
        name = nameResult
      }

      if (!description) {
        const descResult = await p.text({
          message: 'Description (what + when):',
          placeholder: 'Monitor API health. Use when you need endpoint uptime tracking.',
          validate: (v) => {
            if (!v || v.length < 10) return 'Description must be at least 10 characters'
            return undefined
          },
        })
        if (p.isCancel(descResult)) { p.cancel('Cancelled.'); process.exit(0) }
        description = descResult
      }

      if (!args.template) {
        const templateResult = await p.select({
          message: 'Template type:',
          options: [
            { value: 'reactive', label: 'Reactive', hint: 'On-demand, user-triggered' },
            { value: 'autonomous', label: 'Autonomous', hint: 'Proactive with heartbeat/cron' },
            { value: 'workflow', label: 'Workflow', hint: 'Multi-step with checkpoints' },
            { value: 'suite', label: 'Suite', hint: 'Multiple related sub-skills' },
            { value: 'mcp-integration', label: 'MCP Integration', hint: 'MCP server tools' },
            { value: 'knowledge', label: 'Knowledge', hint: 'Pure documentation, no scripts' },
          ],
        })
        if (p.isCancel(templateResult)) { p.cancel('Cancelled.'); process.exit(0) }
        template = templateResult as TemplateType
      }
    }

    if (!name) {
      console.error('Error: skill name is required. Use --no-interactive with all flags or run interactively.')
      process.exit(1)
    }

    if (!description) {
      description = `A ${template} skill called ${name}`
    }

    const config = SkillConfigSchema.parse({
      name,
      userDescription: description,
      templateType: template,
      outputPath: output,
      platforms: ['claude-code'],
      autonomyMode: template === 'autonomous' ? 'proactive' : 'reactive',
    })

    const spinner = isInteractive ? p.spinner() : null
    spinner?.start('Generating skill...')

    const result = await runPipeline(config, (progress) => {
      const msg = `Phase ${progress.phaseNumber}/8: ${progress.message}`
      if (spinner) {
        spinner.message(msg)
      } else {
        console.log(`  [${progress.percentage?.toFixed(0) ?? '?'}%] ${msg}`)
      }
    })

    if (result.success && result.skillDirectory) {
      spinner?.stop('Skill created successfully!')
      if (isInteractive) {
        p.note(
          [
            `Path: ${result.skillDirectory.root}`,
            `Duration: ${result.duration}ms`,
            '',
            'Next steps:',
            `  1. cd ${result.skillDirectory.root}`,
            '  2. Review SKILL.md',
            '  3. Run: skill-creator validate .',
            '  4. Run: skill-creator scan .',
          ].join('\n'),
          'Skill Ready',
        )
        p.outro('Done!')
      } else {
        console.log(`\nSkill created: ${result.skillDirectory.root}`)
        console.log(`Duration: ${result.duration}ms`)
      }
    } else {
      spinner?.stop('Generation failed.')
      console.error('Errors:')
      for (const e of result.errors) console.error(`  - ${e}`)
      process.exit(1)
    }
  },
})
