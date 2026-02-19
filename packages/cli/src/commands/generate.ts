import { defineCommand } from 'citty'
import * as p from '@clack/prompts'
import { runPipeline } from '@skill-creator/core/generator'
import { scanSkill } from '@skill-creator/core/security'
import { packageSkill } from '@skill-creator/core'
import { SkillConfigSchema, type TemplateType } from '@skill-creator/core/schemas'

export default defineCommand({
  meta: {
    name: 'generate',
    description: 'Full pipeline: init + validate + scan + package',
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
      options: ['reactive', 'autonomous', 'workflow', 'suite', 'mcp-integration', 'knowledge'],
      default: 'reactive',
    },
    output: {
      type: 'string',
      description: 'Output directory',
      alias: 'o',
      default: '.',
    },
    platform: {
      type: 'enum',
      description: 'Target platform',
      options: ['claude-code', 'openclaw', 'generic'],
      default: 'claude-code',
    },
    'no-interactive': {
      type: 'boolean',
      description: 'CI mode',
      default: false,
    },
  },
  async run({ args }) {
    const isInteractive = !args['no-interactive'] && !process.env['CI']

    let name = args.name
    let description = args.description
    const template = args.template as TemplateType
    const output = args.output ?? '.'
    const platform = args.platform as 'claude-code' | 'openclaw' | 'generic'

    if (isInteractive && (!name || !description)) {
      p.intro('skill-creator generate - Full Pipeline')

      if (!name) {
        const nameResult = await p.text({
          message: 'Skill name:',
          placeholder: 'my-skill',
          validate: (v) => (!v ? 'Required' : undefined),
        })
        if (p.isCancel(nameResult)) { p.cancel('Cancelled.'); process.exit(0) }
        name = nameResult
      }

      if (!description) {
        const descResult = await p.text({
          message: 'Description:',
          placeholder: 'What this skill does and when to use it',
          validate: (v) => (!v || v.length < 10 ? 'Minimum 10 characters' : undefined),
        })
        if (p.isCancel(descResult)) { p.cancel('Cancelled.'); process.exit(0) }
        description = descResult
      }
    }

    if (!name || !description) {
      console.error('Error: --name and --description required in CI mode')
      process.exit(1)
    }

    const config = SkillConfigSchema.parse({
      name,
      userDescription: description,
      templateType: template,
      outputPath: output,
      platforms: [platform === 'generic' ? 'all' : platform],
      autonomyMode: template === 'autonomous' ? 'proactive' : 'reactive',
    })

    // Step 1: Generate
    const spinner = isInteractive ? p.spinner() : null
    spinner?.start('Running 8-phase pipeline...')

    const result = await runPipeline(config, (progress) => {
      const msg = `Phase ${progress.phaseNumber}/8: ${progress.message}`
      spinner ? spinner.message(msg) : console.log(`  [${progress.percentage?.toFixed(0) ?? '?'}%] ${msg}`)
    })

    if (!result.success || !result.skillDirectory) {
      spinner?.stop('Pipeline failed.')
      console.error('Errors:', result.errors.join(', '))
      process.exit(1)
    }
    spinner?.stop(`Generated in ${result.duration}ms`)

    // Step 2: Security scan
    spinner?.start('Running security scan...')
    const report = await scanSkill(result.skillDirectory.root)
    spinner?.stop(`Security: ${report.riskScore.level} (${report.findings.length} findings)`)

    // Step 3: Package
    spinner?.start('Packaging...')
    const pkg = await packageSkill(result.skillDirectory.root, {
      outputDir: output,
      platform,
      runScan: false, // Already scanned
      includeAiBom: true,
    })
    spinner?.stop(`Packaged: ${(pkg.totalSize / 1024).toFixed(1)} KB`)

    if (isInteractive) {
      p.note(
        [
          `Skill: ${result.skillDirectory.root}`,
          `Package: ${pkg.packagePath}`,
          `Security: ${report.riskScore.level} (${report.findings.length} findings)`,
          `AI-BOM: ${pkg.aiBom?.components.length ?? 0} components`,
          `Size: ${(pkg.totalSize / 1024).toFixed(1)} KB`,
        ].join('\n'),
        'Generation Complete',
      )
      p.outro('Done!')
    } else {
      console.log(`\nSkill: ${result.skillDirectory.root}`)
      console.log(`Package: ${pkg.packagePath}`)
      console.log(`Security: ${report.riskScore.level}`)
      console.log(`Size: ${(pkg.totalSize / 1024).toFixed(1)} KB`)
    }

    process.exit(report.riskScore.passesValidation ? 0 : 1)
  },
})
