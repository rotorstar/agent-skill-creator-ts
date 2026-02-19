import type { TemplateType } from '../../schemas/skill-config'

export const workflowTemplate = {
  type: 'workflow' as TemplateType,
  label: 'Workflow Skill (Checkpoint-based)',
  description: 'Multi-step workflow with user confirmation checkpoints and fallback defaults',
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
    userCheckpoints: true,
    mcpSchemas: false,
    antiPatterns: true,
    errorHandling: true,
  },
  examples: [
    'CV/Resume builder',
    'Project scaffolder',
    'Code migration assistant',
    'Data pipeline builder',
  ],
}
