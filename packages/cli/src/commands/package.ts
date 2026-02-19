import { defineCommand } from 'citty'
import { packageSkill } from '@skill-creator/core'

export default defineCommand({
  meta: {
    name: 'package',
    description: 'Package a skill for distribution with AI-BOM',
  },
  args: {
    path: {
      type: 'positional',
      description: 'Path to skill directory',
      required: true,
    },
    output: {
      type: 'string',
      description: 'Output directory',
      alias: 'o',
    },
    platform: {
      type: 'enum',
      description: 'Target platform',
      options: ['claude-code', 'openclaw', 'generic'],
      default: 'generic',
    },
    'no-scan': {
      type: 'boolean',
      description: 'Skip security scan',
      default: false,
    },
    'no-bom': {
      type: 'boolean',
      description: 'Skip AI-BOM generation',
      default: false,
    },
    json: {
      type: 'boolean',
      description: 'Output as JSON',
      default: false,
    },
  },
  async run({ args }) {
    const platform = args.platform as 'claude-code' | 'openclaw' | 'generic'

    const result = await packageSkill(args.path, {
      outputDir: args.output,
      platform,
      runScan: !args['no-scan'],
      includeAiBom: !args['no-bom'],
    })

    if (args.json) {
      console.log(JSON.stringify({
        packagePath: result.packagePath,
        files: result.files,
        totalSize: result.totalSize,
        passesValidation: result.passesValidation,
        riskLevel: result.securityReport?.riskScore.level,
        components: result.aiBom?.components.length,
      }, null, 2))
    } else {
      console.log(`\nPackage: ${result.packagePath}`)
      console.log(`Size: ${(result.totalSize / 1024).toFixed(1)} KB`)
      console.log(`Files: ${result.files.length}`)
      console.log(`Validation: ${result.passesValidation ? 'PASSED' : 'FAILED'}`)
      console.log()

      console.log('Contents:')
      for (const file of result.files) console.log(`  ${file}`)

      if (result.securityReport) {
        console.log(`\nSecurity: ${result.securityReport.riskScore.level} (${result.securityReport.findings.length} findings)`)
      }
      if (result.aiBom) {
        console.log(`AI-BOM: ${result.aiBom.components.length} components`)
      }
    }

    process.exit(result.passesValidation ? 0 : 1)
  },
})
