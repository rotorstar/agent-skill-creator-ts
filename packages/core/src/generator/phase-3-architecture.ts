import type { PhaseContext, ArchitectureResult } from './pipeline'
import { getTemplate } from '../templates/index'

/**
 * Phase 3: Architecture
 * Plan directory structure according to agentskills.io spec.
 * Manage token budget for progressive disclosure.
 */
export async function runArchitecture(ctx: PhaseContext): Promise<ArchitectureResult> {
  const { config, designResult } = ctx
  const template = getTemplate(config.templateType)

  const fileTree: string[] = []
  const directories: string[] = []

  // Root SKILL.md is always required
  fileTree.push('SKILL.md')

  // Add directories based on template features
  if (template.features.scripts) {
    directories.push('scripts/')
    fileTree.push('scripts/')
  }

  if (template.features.references) {
    directories.push('references/')
    fileTree.push('references/')
  }

  if (template.features.heartbeat) {
    fileTree.push('HEARTBEAT.md')
  }

  // For suite type, plan sub-skill directories
  if (config.templateType === 'suite') {
    const subSkills = designResult?.capabilities ?? ['default']
    for (const skill of subSkills.slice(0, 5)) {
      const subDir = `${skill}/`
      directories.push(subDir)
      fileTree.push(`${subDir}SKILL.md`)
      if (template.features.scripts) {
        fileTree.push(`${subDir}scripts/`)
      }
    }
    directories.push('shared/references/')
    fileTree.push('shared/references/')
  }

  // Token budget based on progressive disclosure spec:
  // Metadata (~100 tokens), Instructions (<5000 tokens), Resources (as needed)
  const tokenBudget = {
    frontmatter: 100,   // ~100 tokens for name + description
    body: 4500,          // <5000 tokens for SKILL.md body (leave margin)
    references: 10000,   // References loaded on demand
  }

  // Knowledge skills get more body tokens since they have no scripts
  if (config.templateType === 'knowledge') {
    tokenBudget.body = 4800
    tokenBudget.references = 5000
  }

  return { fileTree, tokenBudget, directories }
}
