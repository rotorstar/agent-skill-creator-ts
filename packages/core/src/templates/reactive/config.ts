import type { TemplateType } from '../../schemas/skill-config'

export const reactiveTemplate = {
  type: 'reactive' as TemplateType,
  label: 'Reactive Skill',
  description: 'Standard API/tool skill that responds to user requests',
  directories: ['scripts/', 'references/'],
  files: {
    required: ['SKILL.md'],
    optional: ['scripts/*.ts', 'references/*.md'],
  },
  features: {
    scripts: true,
    references: true,
    heartbeat: false,
    cron: false,
    userCheckpoints: false,
    mcpSchemas: false,
    antiPatterns: true,
    errorHandling: true,
  },
  examples: [
    'API data analyzer',
    'File format converter',
    'Code review assistant',
    'Database query builder',
  ],
}
