import { parse } from 'yaml'
import {
  SkillFrontmatterSchema,
  StrictSkillFrontmatterSchema,
  type SkillFrontmatter,
} from '../schemas/skill-frontmatter'

export interface FrontmatterValidationResult {
  valid: boolean
  frontmatter: SkillFrontmatter | null
  errors: string[]
  warnings: string[]
}

/**
 * Parse and validate SKILL.md YAML frontmatter against agentskills.io spec
 */
export function validateFrontmatter(
  skillMdContent: string,
  strict = false,
): FrontmatterValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Extract frontmatter between --- delimiters
  const match = skillMdContent.match(/^---\n([\s\S]*?)\n---/)
  if (!match?.[1]) {
    return {
      valid: false,
      frontmatter: null,
      errors: ['SKILL.md must start with YAML frontmatter between --- delimiters'],
      warnings: [],
    }
  }

  // Parse YAML
  let parsed: unknown
  try {
    parsed = parse(match[1])
  } catch (e) {
    return {
      valid: false,
      frontmatter: null,
      errors: [`YAML parse error: ${e instanceof Error ? e.message : String(e)}`],
      warnings: [],
    }
  }

  // Validate against schema
  const schema = strict ? StrictSkillFrontmatterSchema : SkillFrontmatterSchema
  const result = schema.safeParse(parsed)

  if (!result.success) {
    for (const issue of result.error.issues) {
      const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : ''
      errors.push(`${path}${issue.message}`)
    }
    return { valid: false, frontmatter: null, errors, warnings }
  }

  const frontmatter = result.data as SkillFrontmatter

  // Quality warnings (non-blocking)
  if (frontmatter.description.length < 50) {
    warnings.push('Description is very short. Consider adding more detail for agent discoverability.')
  }

  if (!frontmatter.description.toLowerCase().includes('when') &&
      !frontmatter.description.toLowerCase().includes('use')) {
    warnings.push('Description should explain when to use the skill.')
  }

  if (frontmatter.metadata && Object.keys(frontmatter.metadata).length > 10) {
    warnings.push('Metadata has many keys. Keep metadata focused.')
  }

  return { valid: true, frontmatter, errors, warnings }
}
