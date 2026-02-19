import { runPipeline } from '@skill-creator/core/generator'
import { scanSkill, generateAiBom } from '@skill-creator/core/security'
import { SkillConfigSchema } from '@skill-creator/core/schemas'

export async function POST(request: Request): Promise<Response> {
  const body = await request.json() as {
    name: string
    description: string
    templateType: string
    outputPath?: string
  }

  const config = SkillConfigSchema.parse({
    name: body.name,
    userDescription: body.description,
    templateType: body.templateType,
    outputPath: body.outputPath ?? '/tmp/skill-output',
    platforms: ['claude-code'],
    autonomyMode: body.templateType === 'autonomous' ? 'proactive' : 'reactive',
  })

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      function send(event: string, data: unknown) {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`))
      }

      try {
        // Run pipeline with progress streaming
        const result = await runPipeline(config, (progress) => {
          send('progress', {
            phase: progress.phase,
            phaseNumber: progress.phaseNumber,
            status: progress.status,
            message: progress.message,
            percentage: progress.percentage,
          })
        })

        if (!result.success || !result.skillDirectory) {
          send('error', { errors: result.errors })
          controller.close()
          return
        }

        send('progress', { phase: 'scan', phaseNumber: 9, status: 'in-progress', message: 'Running security scan...', percentage: 92 })

        // Run security scan
        const report = await scanSkill(result.skillDirectory.root)
        send('security', {
          riskScore: report.riskScore,
          findings: report.findings.length,
          owaspCoverage: report.owaspCoverage,
        })

        // Generate AI-BOM
        const bom = generateAiBom(result.skillDirectory.root, report)

        send('complete', {
          skillPath: result.skillDirectory.root,
          duration: result.duration,
          security: report.riskScore,
          aiBom: { components: bom.components.length, vulnerabilities: bom.vulnerabilities.length },
        })
      } catch (error) {
        send('error', { errors: [error instanceof Error ? error.message : String(error)] })
      }

      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
