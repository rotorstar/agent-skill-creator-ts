import type { PhaseContext, DiscoveryResult } from './pipeline'

/**
 * Phase 1: Discovery
 * Research APIs, npm packages, and tools relevant to the skill being created.
 * Outputs a ranked list of dependencies and API recommendations.
 */
export async function runDiscovery(ctx: PhaseContext): Promise<DiscoveryResult> {
  const { config } = ctx
  const apis: DiscoveryResult['apis'] = []
  const packages: DiscoveryResult['packages'] = []
  const recommendations: string[] = []

  // Analyze user description for technology hints
  const description = config.userDescription.toLowerCase()

  // Common API pattern detection
  const apiPatterns: Array<{ keywords: string[]; api: DiscoveryResult['apis'][0] }> = [
    {
      keywords: ['github', 'repository', 'repo', 'git'],
      api: { name: 'GitHub API', url: 'https://api.github.com', description: 'GitHub REST/GraphQL API' },
    },
    {
      keywords: ['email', 'gmail', 'mail'],
      api: { name: 'Gmail API', url: 'https://gmail.googleapis.com', description: 'Google Gmail API' },
    },
    {
      keywords: ['slack', 'message', 'notification'],
      api: { name: 'Slack API', url: 'https://api.slack.com', description: 'Slack Web API' },
    },
    {
      keywords: ['database', 'sql', 'postgres', 'supabase'],
      api: { name: 'Database', url: '', description: 'Database access required' },
    },
  ]

  for (const pattern of apiPatterns) {
    if (pattern.keywords.some((k) => description.includes(k))) {
      apis.push(pattern.api)
    }
  }

  // Package recommendations based on template type
  if (config.templateType === 'autonomous') {
    recommendations.push('Consider using node-cron for scheduling')
    packages.push({ name: 'node-cron', version: '^3.0.0', description: 'Cron-like job scheduler' })
  }

  if (config.templateType === 'mcp-integration') {
    recommendations.push('Document MCP tool schemas with TypeScript interfaces')
    packages.push({ name: '@modelcontextprotocol/sdk', version: '^1.0.0', description: 'MCP SDK' })
  }

  // General recommendations
  if (apis.length === 0) {
    recommendations.push('No specific APIs detected. Consider what external services this skill needs.')
  }

  recommendations.push('Use fetch() for HTTP requests (built into Node.js 20+)')
  recommendations.push('Use zod for runtime validation of API responses')

  return { apis, packages, recommendations }
}
