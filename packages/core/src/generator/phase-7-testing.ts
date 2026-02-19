import type { PhaseContext, TestingResult } from './pipeline'
import { SkillFrontmatterSchema } from '../schemas/skill-frontmatter'
import { parse } from 'yaml'

/**
 * Phase 7: Testing
 * Validate generated skill against agentskills.io spec.
 * Checks structure, frontmatter, progressive disclosure limits.
 */
export async function runTesting(ctx: PhaseContext): Promise<TestingResult> {
  const { implementationResult, activationResult, config } = ctx
  if (!implementationResult) throw new Error('Phase 5 (Implementation) must run before Phase 7')
  if (!activationResult) throw new Error('Phase 4 (Activation) must run before Phase 7')

  const errors: string[] = []

  // 1. Validate frontmatter YAML
  try {
    const frontmatter = parse(activationResult.frontmatterYaml)
    const result = SkillFrontmatterSchema.safeParse(frontmatter)
    if (!result.success) {
      for (const issue of result.error.issues) {
        errors.push(`Frontmatter: ${issue.path.join('.')} - ${issue.message}`)
      }
    }
  } catch (e) {
    errors.push(`Frontmatter YAML parse error: ${e instanceof Error ? e.message : String(e)}`)
  }

  // 2. Check SKILL.md line count (must be under 500 lines per spec)
  const lineCount = implementationResult.skillMdContent.split('\n').length
  if (lineCount > 500) {
    errors.push(
      `SKILL.md is ${lineCount} lines (max 500). Move content to references/.`,
    )
  }

  // 3. Validate skill name matches directory convention
  const nameRegex = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/
  if (!nameRegex.test(activationResult.name)) {
    errors.push(`Skill name "${activationResult.name}" does not match kebab-case convention`)
  }

  // 4. Check description length
  if (activationResult.description.length > 1024) {
    errors.push(`Description exceeds 1024 characters (${activationResult.description.length})`)
  }

  // 5. Validate scripts have shebang or proper structure
  for (const script of implementationResult.scripts) {
    if (script.path.endsWith('.ts') && !script.content.includes('import')) {
      errors.push(`${script.path}: TypeScript script should have imports`)
    }
  }

  // 6. Check progressive disclosure token estimates
  const bodyTokens = estimateTokens(implementationResult.skillMdContent)
  if (bodyTokens > 5000) {
    errors.push(
      `SKILL.md body estimated at ${bodyTokens} tokens (recommended <5000). Consider moving content to references.`,
    )
  }

  // 7. Template-specific checks
  if (config.templateType === 'autonomous' && !implementationResult.heartbeatMd) {
    errors.push('Autonomous skill must include HEARTBEAT.md')
  }

  return {
    passed: errors.length === 0,
    validationErrors: errors,
  }
}

/**
 * Rough token estimation: ~4 characters per token for English text
 */
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4)
}
