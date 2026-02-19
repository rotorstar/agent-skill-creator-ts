import { defineCommand } from 'citty'
import { scanSkill } from '@skill-creator/core/security'
import { generateAiBom } from '@skill-creator/core'

export default defineCommand({
  meta: {
    name: 'scan',
    description: 'Run 3-layer security scan (OWASP ASI01-10)',
  },
  args: {
    path: {
      type: 'positional',
      description: 'Path to skill directory',
      required: true,
    },
    json: {
      type: 'boolean',
      description: 'Output as JSON',
      default: false,
    },
    'min-severity': {
      type: 'enum',
      description: 'Minimum severity to report',
      options: ['critical', 'high', 'medium', 'low', 'info'],
      default: 'info',
    },
    'with-bom': {
      type: 'boolean',
      description: 'Include AI-BOM in output',
      default: false,
    },
  },
  async run({ args }) {
    const minSeverity = args['min-severity'] as 'critical' | 'high' | 'medium' | 'low' | 'info'

    const report = await scanSkill(args.path, {
      staticAnalysis: true,
      behavioralAnalysis: true,
      llmInspection: false,
      minSeverity,
    })

    if (args.json) {
      const output: Record<string, unknown> = { report }
      if (args['with-bom']) {
        output['aiBom'] = generateAiBom(args.path, report)
      }
      console.log(JSON.stringify(output, null, 2))
    } else {
      console.log(`\nSecurity Scan: ${report.skillName}`)
      console.log(`Risk: ${report.riskScore.score}/100 (${report.riskScore.level})`)
      console.log(`Passes: ${report.riskScore.passesValidation}`)
      console.log(`Duration: ${report.scanDuration}ms`)
      console.log()

      console.log('Layers:')
      console.log(`  Static:     ${report.layerResults.static.findingsCount} findings`)
      console.log(`  Behavioral: ${report.layerResults.behavioral.findingsCount} findings`)
      console.log(`  LLM:        ${report.layerResults.llm.scanned ? report.layerResults.llm.findingsCount + ' findings' : 'skipped'}`)
      console.log()

      console.log('OWASP ASI Coverage:')
      for (const cov of report.owaspCoverage) {
        const icon = cov.status === 'pass' ? 'OK' : cov.status === 'fail' ? 'FAIL' : cov.status === 'warning' ? 'WARN' : 'N/A'
        console.log(`  ${cov.id} [${icon}] ${cov.threat} (${cov.findings} findings)`)
      }

      if (report.findings.length > 0) {
        console.log(`\nFindings (${report.findings.length}):`)
        for (const f of report.findings) {
          console.log(`  [${f.severity.toUpperCase()}] ${f.file}${f.line ? ':' + f.line : ''} - ${f.description}`)
        }
      } else {
        console.log('\nNo findings.')
      }

      if (args['with-bom']) {
        const bom = generateAiBom(args.path, report)
        console.log(`\nAI-BOM: ${bom.components.length} components, ${bom.vulnerabilities.length} vulnerabilities`)
      }
    }

    process.exit(report.riskScore.passesValidation ? 0 : 1)
  },
})
