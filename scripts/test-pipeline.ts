#!/usr/bin/env tsx
/**
 * E2E test: Run full 8-phase pipeline
 */
import { runPipeline } from '../packages/core/src/generator/pipeline.js'

async function main() {
  console.log('Running 8-phase pipeline E2E test...\n')

  const result = await runPipeline(
    {
      name: 'api-health-monitor',
      userDescription:
        'Monitor API endpoints for health and uptime. Alert when services go down or response times exceed thresholds.',
      templateType: 'autonomous',
      autonomyMode: 'proactive',
      platforms: ['claude-code', 'openclaw'],
      outputPath: '/tmp/skill-test',
      strictValidation: true,
      includeAntiPatterns: true,
      includeErrorHandling: true,
      runSecurityScan: true,
      generateAiBom: true,
      heartbeat: { intervalMinutes: 5 },
    },
    (progress) => {
      console.log(
        `  [${progress.phaseNumber}/8] ${progress.phase}: ${progress.status} - ${progress.message} (${progress.percentage}%)`,
      )
    },
  )

  console.log()
  console.log('=== Pipeline Result ===')
  console.log('Success:', result.success)
  console.log('Duration:', result.duration, 'ms')
  console.log('Errors:', result.errors.length > 0 ? result.errors : 'None')
  if (result.skillDirectory) {
    console.log('Output:', result.skillDirectory.root)
    console.log('Scripts:', result.skillDirectory.scripts)
    console.log('References:', result.skillDirectory.references)
    console.log('Heartbeat:', result.skillDirectory.heartbeatMd ? 'Yes' : 'No')
  }
}

main().catch(console.error)
