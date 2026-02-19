import type { TemplateType } from '../../schemas/skill-config'

export const knowledgeTemplate = {
  type: 'knowledge' as TemplateType,
  label: 'Knowledge Skill (Guidance-Only)',
  description: 'Pure markdown guidance with checklists, formulas, and decision trees. No code.',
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
    mcpSchemas: false,
    antiPatterns: false,
    errorHandling: false,
  },
  examples: [
    'CV/Resume writing guide',
    'Code review checklist',
    'Architecture decision guide',
    'Interview preparation',
  ],
}
