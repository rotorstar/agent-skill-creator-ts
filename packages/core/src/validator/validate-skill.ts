import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, basename } from 'node:path'
import { validateFrontmatter, type FrontmatterValidationResult } from './validate-frontmatter'

export interface SkillValidationResult {
  valid: boolean
  skillName: string
  skillPath: string
  frontmatter: FrontmatterValidationResult
  structure: StructureValidationResult
  progressiveDisclosure: ProgressiveDisclosureResult
  errors: string[]
  warnings: string[]
}

interface StructureValidationResult {
  hasSkillMd: boolean
  hasScripts: boolean
  hasReferences: boolean
  hasAssets: boolean
  hasHeartbeat: boolean
  unknownFiles: string[]
  unknownDirs: string[]
}

interface ProgressiveDisclosureResult {
  skillMdLines: number
  skillMdTokenEstimate: number
  exceedsLineLimit: boolean
  exceedsTokenLimit: boolean
}

/**
 * Validate a complete skill directory against agentskills.io spec
 */
export function validateSkill(skillPath: string, strict = false): SkillValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const skillName = basename(skillPath)

  // 1. Check directory exists
  if (!existsSync(skillPath)) {
    return {
      valid: false,
      skillName,
      skillPath,
      frontmatter: { valid: false, frontmatter: null, errors: [], warnings: [] },
      structure: emptyStructure(),
      progressiveDisclosure: emptyDisclosure(),
      errors: [`Directory not found: ${skillPath}`],
      warnings: [],
    }
  }

  // 2. Check SKILL.md exists
  const skillMdPath = join(skillPath, 'SKILL.md')
  if (!existsSync(skillMdPath)) {
    return {
      valid: false,
      skillName,
      skillPath,
      frontmatter: { valid: false, frontmatter: null, errors: [], warnings: [] },
      structure: emptyStructure(),
      progressiveDisclosure: emptyDisclosure(),
      errors: ['Missing required file: SKILL.md'],
      warnings: [],
    }
  }

  // 3. Read and validate SKILL.md
  const skillMdContent = readFileSync(skillMdPath, 'utf-8')
  const frontmatterResult = validateFrontmatter(skillMdContent, strict)

  if (!frontmatterResult.valid) {
    errors.push(...frontmatterResult.errors)
  }
  warnings.push(...frontmatterResult.warnings)

  // 4. Validate name matches directory
  if (frontmatterResult.frontmatter?.name && frontmatterResult.frontmatter.name !== skillName) {
    errors.push(
      `Frontmatter name "${frontmatterResult.frontmatter.name}" must match directory name "${skillName}"`,
    )
  }

  // 5. Validate directory structure
  const structure = validateStructure(skillPath)
  if (structure.unknownFiles.length > 0) {
    warnings.push(`Unknown files at root: ${structure.unknownFiles.join(', ')}`)
  }
  if (structure.unknownDirs.length > 0) {
    warnings.push(`Unknown directories: ${structure.unknownDirs.join(', ')}`)
  }

  // 6. Progressive disclosure checks
  const disclosure = validateProgressiveDisclosure(skillMdContent)
  if (disclosure.exceedsLineLimit) {
    errors.push(
      `SKILL.md is ${disclosure.skillMdLines} lines (max 500). Move content to references/.`,
    )
  }
  if (disclosure.exceedsTokenLimit) {
    warnings.push(
      `SKILL.md estimated at ${disclosure.skillMdTokenEstimate} tokens (recommended <5000).`,
    )
  }

  return {
    valid: errors.length === 0,
    skillName,
    skillPath,
    frontmatter: frontmatterResult,
    structure,
    progressiveDisclosure: disclosure,
    errors,
    warnings,
  }
}

function validateStructure(skillPath: string): StructureValidationResult {
  const entries = readdirSync(skillPath)
  const knownFiles = new Set(['SKILL.md', 'HEARTBEAT.md', 'LICENSE', 'LICENSE.txt'])
  const knownDirs = new Set(['scripts', 'references', 'assets'])

  const unknownFiles: string[] = []
  const unknownDirs: string[] = []

  for (const entry of entries) {
    const fullPath = join(skillPath, entry)
    const stat = statSync(fullPath)

    if (stat.isFile() && !knownFiles.has(entry)) {
      unknownFiles.push(entry)
    }
    if (stat.isDirectory() && !knownDirs.has(entry)) {
      unknownDirs.push(entry)
    }
  }

  return {
    hasSkillMd: entries.includes('SKILL.md'),
    hasScripts: entries.includes('scripts'),
    hasReferences: entries.includes('references'),
    hasAssets: entries.includes('assets'),
    hasHeartbeat: entries.includes('HEARTBEAT.md'),
    unknownFiles,
    unknownDirs,
  }
}

function validateProgressiveDisclosure(content: string): ProgressiveDisclosureResult {
  const lines = content.split('\n')
  const lineCount = lines.length
  const tokenEstimate = Math.ceil(content.length / 4)

  return {
    skillMdLines: lineCount,
    skillMdTokenEstimate: tokenEstimate,
    exceedsLineLimit: lineCount > 500,
    exceedsTokenLimit: tokenEstimate > 5000,
  }
}

function emptyStructure(): StructureValidationResult {
  return {
    hasSkillMd: false,
    hasScripts: false,
    hasReferences: false,
    hasAssets: false,
    hasHeartbeat: false,
    unknownFiles: [],
    unknownDirs: [],
  }
}

function emptyDisclosure(): ProgressiveDisclosureResult {
  return {
    skillMdLines: 0,
    skillMdTokenEstimate: 0,
    exceedsLineLimit: false,
    exceedsTokenLimit: false,
  }
}
