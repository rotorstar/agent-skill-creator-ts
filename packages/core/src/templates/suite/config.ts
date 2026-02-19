import type { TemplateType } from '../../schemas/skill-config'

export const suiteTemplate = {
  type: 'suite' as TemplateType,
  label: 'Skill Suite (Multi-Skill)',
  description: 'Multiple related skills orchestrated together with shared references',
  directories: ['scripts/', 'references/'],
  files: {
    required: ['SKILL.md'],
    optional: ['*/SKILL.md', 'shared/references/*.md'],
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
    'Analytics suite (collector + analyzer + reporter)',
    'DevOps toolkit (deploy + monitor + rollback)',
    'Data pipeline (extract + transform + load)',
  ],
}
