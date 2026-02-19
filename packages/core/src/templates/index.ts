import { reactiveTemplate } from './reactive/config'
import { autonomousTemplate } from './autonomous/config'
import { suiteTemplate } from './suite/config'
import { workflowTemplate } from './workflow/config'
import { mcpIntegrationTemplate } from './mcp-integration/config'
import { knowledgeTemplate } from './knowledge/config'
import type { TemplateType } from '../schemas/skill-config'

export const templates: Record<TemplateType, typeof reactiveTemplate> = {
  reactive: reactiveTemplate,
  autonomous: autonomousTemplate,
  suite: suiteTemplate,
  workflow: workflowTemplate,
  'mcp-integration': mcpIntegrationTemplate,
  knowledge: knowledgeTemplate,
}

export function getTemplate(type: TemplateType) {
  return templates[type]
}

export function listTemplates() {
  return Object.values(templates).map((t) => ({
    type: t.type,
    label: t.label,
    description: t.description,
  }))
}

export {
  reactiveTemplate,
  autonomousTemplate,
  suiteTemplate,
  workflowTemplate,
  mcpIntegrationTemplate,
  knowledgeTemplate,
}
