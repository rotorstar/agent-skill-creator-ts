import type { PhaseContext, DesignResult } from './pipeline'

/**
 * Phase 2: Design
 * Determine capabilities, autonomy mode, and use cases based on
 * discovery results and user description.
 */
export async function runDesign(ctx: PhaseContext): Promise<DesignResult> {
  const { config, discoveryResult } = ctx
  const description = config.userDescription.toLowerCase()

  // Determine capabilities from description
  const capabilities: string[] = []
  const capabilityPatterns: Array<{ keywords: string[]; capability: string }> = [
    { keywords: ['search', 'find', 'query', 'lookup'], capability: 'search' },
    { keywords: ['create', 'generate', 'build', 'scaffold'], capability: 'create' },
    { keywords: ['analyze', 'review', 'audit', 'inspect'], capability: 'analyze' },
    { keywords: ['monitor', 'watch', 'track', 'alert'], capability: 'monitor' },
    { keywords: ['convert', 'transform', 'format', 'export'], capability: 'transform' },
    { keywords: ['send', 'notify', 'email', 'message'], capability: 'notify' },
    { keywords: ['schedule', 'cron', 'periodic', 'recurring'], capability: 'schedule' },
    { keywords: ['validate', 'check', 'verify', 'test'], capability: 'validate' },
  ]

  for (const pattern of capabilityPatterns) {
    if (pattern.keywords.some((k) => description.includes(k))) {
      capabilities.push(pattern.capability)
    }
  }

  if (capabilities.length === 0) {
    capabilities.push('general')
  }

  // Determine autonomy mode
  let autonomyMode: DesignResult['autonomyMode'] = config.autonomyMode
  if (capabilities.includes('monitor') || capabilities.includes('schedule')) {
    autonomyMode = 'proactive'
  }

  // Generate use cases
  const useCases = generateUseCases(config.userDescription, capabilities)

  return {
    capabilities,
    autonomyMode,
    templateType: config.templateType,
    useCases,
  }
}

function generateUseCases(description: string, capabilities: string[]): string[] {
  const useCases: string[] = []

  if (capabilities.includes('search')) {
    useCases.push(`Search and retrieve relevant data based on user queries`)
  }
  if (capabilities.includes('create')) {
    useCases.push(`Generate new content or artifacts from specifications`)
  }
  if (capabilities.includes('analyze')) {
    useCases.push(`Analyze and provide insights on input data`)
  }
  if (capabilities.includes('monitor')) {
    useCases.push(`Continuously monitor and alert on status changes`)
  }
  if (capabilities.includes('transform')) {
    useCases.push(`Convert data between formats or representations`)
  }

  if (useCases.length === 0) {
    useCases.push(`Assist users with tasks related to: ${description}`)
  }

  return useCases
}
