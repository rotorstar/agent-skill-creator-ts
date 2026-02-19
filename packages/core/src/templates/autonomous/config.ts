import type { TemplateType } from '../../schemas/skill-config'

export const autonomousTemplate = {
  type: 'autonomous' as TemplateType,
  label: 'Autonomous Skill (OpenClaw)',
  description: 'Proactive skill with HEARTBEAT.md and Cron scheduling',
  directories: ['scripts/', 'references/'],
  files: {
    required: ['SKILL.md', 'HEARTBEAT.md'],
    optional: ['scripts/*.ts', 'references/*.md'],
  },
  features: {
    scripts: true,
    references: true,
    heartbeat: true,
    cron: true,
    userCheckpoints: false,
    mcpSchemas: false,
    antiPatterns: true,
    errorHandling: true,
  },
  examples: [
    'API health monitor',
    'Security alert watcher',
    'Price tracker',
    'Dependency update checker',
  ],
}
