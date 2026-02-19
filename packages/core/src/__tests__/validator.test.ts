import { describe, it, expect, afterEach } from 'vitest'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { validateSkill } from '../validator/validate-skill'

function createTempSkill(dirName: string, skillMdContent: string, extraFiles?: Record<string, string>): string {
  // Directory name must match the frontmatter `name` field (agentskills.io spec)
  const dir = join(tmpdir(), dirName)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'SKILL.md'), skillMdContent)

  if (extraFiles) {
    for (const [path, content] of Object.entries(extraFiles)) {
      const fullPath = join(dir, path)
      mkdirSync(join(fullPath, '..'), { recursive: true })
      writeFileSync(fullPath, content)
    }
  }

  return dir
}

describe('validateSkill', () => {
  const tempDirs: string[] = []

  afterEach(() => {
    for (const dir of tempDirs) {
      rmSync(dir, { recursive: true, force: true })
    }
    tempDirs.length = 0
  })

  it('validates a minimal valid skill', () => {
    const dir = createTempSkill(
      'valid-skill',
      '---\nname: valid-skill\ndescription: A valid skill\n---\n# Valid Skill\n\nDoes something useful.',
    )
    tempDirs.push(dir)

    const result = validateSkill(dir)
    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
    expect(result.structure.hasSkillMd).toBe(true)
  })

  it('fails when SKILL.md is missing', () => {
    const dir = join(tmpdir(), `test-no-skill-${Date.now()}`)
    mkdirSync(dir, { recursive: true })
    tempDirs.push(dir)

    const result = validateSkill(dir)
    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  it('fails for non-existent directory', () => {
    const result = validateSkill('/nonexistent/path/to/skill')
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.includes('not found'))).toBe(true)
  })

  it('detects scripts and references directories', () => {
    const dir = createTempSkill(
      'with-dirs',
      '---\nname: with-dirs\ndescription: Has extra directories\n---\n# Skill',
      {
        'scripts/main.ts': 'export function run() {}',
        'references/guide.md': '# Guide',
      },
    )
    tempDirs.push(dir)

    const result = validateSkill(dir)
    expect(result.structure.hasScripts).toBe(true)
    expect(result.structure.hasReferences).toBe(true)
  })

  it('checks progressive disclosure line limits', () => {
    const longContent = '---\nname: long-skill\ndescription: A skill\n---\n' + '# Heading\n\nLine of content.\n'.repeat(600)
    const dir = createTempSkill('long-skill', longContent)
    tempDirs.push(dir)

    const result = validateSkill(dir)
    expect(result.progressiveDisclosure.exceedsLineLimit).toBe(true)
  })

  it('reports unknown files as warnings', () => {
    const dir = createTempSkill(
      'unknown-files',
      '---\nname: unknown-files\ndescription: Has unknown files\n---\n# Skill',
      { 'random.txt': 'unexpected file' },
    )
    tempDirs.push(dir)

    const result = validateSkill(dir)
    expect(result.structure.unknownFiles.length).toBeGreaterThan(0)
  })
})

describe('validateSkill - strict mode', () => {
  const tempDirs: string[] = []

  afterEach(() => {
    for (const dir of tempDirs) {
      rmSync(dir, { recursive: true, force: true })
    }
    tempDirs.length = 0
  })

  it('passes strict validation with good description', () => {
    const dir = createTempSkill(
      'strict-skill',
      '---\nname: strict-skill\ndescription: Use this skill to generate comprehensive API documentation when building REST endpoints for your project\n---\n# Strict Skill\n\nDoes great things.',
    )
    tempDirs.push(dir)

    const result = validateSkill(dir, true)
    expect(result.frontmatter.valid).toBe(true)
  })

  it('fails strict validation with short description', () => {
    const dir = createTempSkill(
      'strict-fail',
      '---\nname: strict-fail\ndescription: Too short\n---\n# Skill',
    )
    tempDirs.push(dir)

    const result = validateSkill(dir, true)
    expect(result.frontmatter.valid).toBe(false)
  })
})
