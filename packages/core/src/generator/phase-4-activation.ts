import type { PhaseContext, ActivationResult } from './pipeline'
import { SkillNameSchema, SkillDescriptionSchema } from '../schemas/skill-frontmatter'
import { stringify } from 'yaml'

/**
 * Phase 4: Activation (Description Engineering)
 * Optimize the `description` field (max 1024 chars) for agent discoverability.
 * Generate YAML frontmatter.
 */
export async function runActivation(ctx: PhaseContext): Promise<ActivationResult> {
  const { config, designResult } = ctx

  // Validate and normalize skill name
  const name = normalizeName(config.name)
  const nameResult = SkillNameSchema.safeParse(name)
  if (!nameResult.success) {
    throw new Error(`Invalid skill name "${name}": ${nameResult.error.issues[0]?.message}`)
  }

  // Engineer the description for maximum agent discoverability
  const description = engineerDescription(
    config.userDescription,
    designResult?.capabilities ?? [],
    designResult?.useCases ?? [],
  )

  const descResult = SkillDescriptionSchema.safeParse(description)
  if (!descResult.success) {
    throw new Error(`Invalid description: ${descResult.error.issues[0]?.message}`)
  }

  // Build frontmatter object
  const frontmatter: Record<string, unknown> = {
    name,
    description,
  }

  // Add optional fields
  if (config.platforms.includes('openclaw') || config.autonomyMode === 'proactive') {
    frontmatter.compatibility = 'Designed for Claude Code and OpenClaw (or similar agentic platforms)'
  }

  // Metadata with author info
  frontmatter.metadata = {
    generator: 'agent-skill-creator-ts',
    'generator-version': '1.0.0',
    'template-type': config.templateType,
  }

  // Generate YAML
  const frontmatterYaml = stringify(frontmatter, { lineWidth: 0 })

  return { name, description, frontmatterYaml }
}

/**
 * Normalize a skill name to kebab-case
 */
function normalizeName(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')  // Replace non-alphanumeric with hyphens
    .replace(/-+/g, '-')           // Collapse consecutive hyphens
    .replace(/^-|-$/g, '')         // Trim leading/trailing hyphens
}

/**
 * Engineer a description optimized for agent discoverability.
 * Must describe WHAT the skill does AND WHEN to use it.
 * Max 1024 characters.
 */
function engineerDescription(
  userDescription: string,
  capabilities: string[],
  useCases: string[],
): string {
  // Start with user description
  let desc = userDescription.trim()

  // Ensure it describes "when to use" if not already present
  const hasWhenClause = /\b(when|use this|use for|help with|if you need)\b/i.test(desc)
  if (!hasWhenClause && useCases.length > 0) {
    desc += `. Use when ${useCases[0]?.toLowerCase()}`
  }

  // Add capability keywords for discoverability
  const capKeywords = capabilities.filter((c) => !desc.toLowerCase().includes(c))
  if (capKeywords.length > 0) {
    const remaining = 1024 - desc.length - 20
    if (remaining > 0) {
      const keywordStr = capKeywords.join(', ')
      if (keywordStr.length < remaining) {
        desc += `. Capabilities: ${keywordStr}.`
      }
    }
  }

  // Ensure it ends with a period
  if (!desc.endsWith('.')) {
    desc += '.'
  }

  // Truncate to 1024 if necessary
  if (desc.length > 1024) {
    desc = desc.slice(0, 1021) + '...'
  }

  return desc
}
