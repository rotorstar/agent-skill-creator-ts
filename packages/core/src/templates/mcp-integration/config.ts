import type { TemplateType } from '../../schemas/skill-config'

export const mcpIntegrationTemplate = {
  type: 'mcp-integration' as TemplateType,
  label: 'MCP Integration Skill',
  description: 'Describes MCP Server tools with schemas for agent consumption',
  directories: ['references/'],
  files: {
    required: ['SKILL.md'],
    optional: ['references/*.md'],
  },
  features: {
    scripts: false,
    references: true,
    heartbeat: false,
    cron: false,
    userCheckpoints: false,
    mcpSchemas: true,
    antiPatterns: true,
    errorHandling: true,
  },
  examples: [
    'Job search via JobSpy MCP',
    'Database explorer MCP',
    'Cloud resource manager MCP',
    'CRM integration MCP',
  ],
}
