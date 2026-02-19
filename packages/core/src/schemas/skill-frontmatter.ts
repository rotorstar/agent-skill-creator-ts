import { z } from 'zod'

/**
 * agentskills.io Specification - SKILL.md YAML Frontmatter
 * Source: https://agentskills.io/specification
 *
 * All types derived from these schemas via z.infer<typeof Schema>
 */

// Name: 1-64 chars, lowercase alphanumeric + hyphens, no start/end hyphen, no consecutive hyphens
const SKILL_NAME_REGEX = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/

export const SkillNameSchema = z
  .string()
  .min(1)
  .max(64)
  .regex(SKILL_NAME_REGEX, 'Must be lowercase alphanumeric with hyphens, cannot start/end with hyphen')
  .refine((val) => !val.includes('--'), 'Must not contain consecutive hyphens')

// Description: 1-1024 chars, should describe what + when
export const SkillDescriptionSchema = z
  .string()
  .min(1, 'Description must not be empty')
  .max(1024, 'Description must not exceed 1024 characters')

// Compatibility: 1-500 chars if provided
export const SkillCompatibilitySchema = z
  .string()
  .min(1)
  .max(500)
  .optional()

// Metadata: string-to-string key-value map
export const SkillMetadataSchema = z.record(z.string(), z.string()).optional()

// Allowed-tools: space-delimited string (experimental)
export const SkillAllowedToolsSchema = z.string().optional()

/**
 * Complete SKILL.md YAML Frontmatter Schema
 * Matches agentskills.io specification exactly
 */
export const SkillFrontmatterSchema = z.object({
  name: SkillNameSchema,
  description: SkillDescriptionSchema,
  license: z.string().optional(),
  compatibility: SkillCompatibilitySchema,
  metadata: SkillMetadataSchema,
  'allowed-tools': SkillAllowedToolsSchema,
})

export type SkillFrontmatter = z.infer<typeof SkillFrontmatterSchema>

/**
 * Strict frontmatter: additional quality checks beyond spec minimum
 */
export const StrictSkillFrontmatterSchema = SkillFrontmatterSchema.extend({
  description: SkillDescriptionSchema.refine(
    (val) => val.length >= 50,
    'Description should be at least 50 characters for good agent discoverability',
  ),
}).refine(
  (data) => {
    // Ensure description mentions both what + when (quality check)
    const lower = data.description.toLowerCase()
    const hasAction = /\b(extract|create|search|generate|monitor|analyze|build|manage|convert|process)\b/.test(lower)
    const hasTrigger = /\b(when|use|if|for|help)\b/.test(lower)
    return hasAction && hasTrigger
  },
  { message: 'Description should describe both what the skill does AND when to use it' },
)

export type StrictSkillFrontmatter = z.infer<typeof StrictSkillFrontmatterSchema>
