import { describe, it, expect } from 'vitest'
import {
  SkillNameSchema,
  SkillDescriptionSchema,
  SkillFrontmatterSchema,
  StrictSkillFrontmatterSchema,
  TemplateTypeSchema,
  AutonomyModeSchema,
  PlatformSchema,
  PipelinePhaseSchema,
  SeveritySchema,
  SkillConfigSchema,
  RiskScoreSchema,
} from '../schemas/index'

describe('SkillNameSchema', () => {
  it('accepts valid kebab-case names', () => {
    expect(SkillNameSchema.parse('my-skill')).toBe('my-skill')
    expect(SkillNameSchema.parse('a')).toBe('a')
    expect(SkillNameSchema.parse('skill123')).toBe('skill123')
    expect(SkillNameSchema.parse('api-health-monitor')).toBe('api-health-monitor')
  })

  it('rejects uppercase characters', () => {
    expect(() => SkillNameSchema.parse('MySkill')).toThrow()
  })

  it('rejects names starting with a hyphen', () => {
    expect(() => SkillNameSchema.parse('-my-skill')).toThrow()
  })

  it('rejects names ending with a hyphen', () => {
    expect(() => SkillNameSchema.parse('my-skill-')).toThrow()
  })

  it('rejects consecutive hyphens', () => {
    expect(() => SkillNameSchema.parse('my--skill')).toThrow()
  })

  it('rejects empty strings', () => {
    expect(() => SkillNameSchema.parse('')).toThrow()
  })

  it('rejects names over 64 characters', () => {
    expect(() => SkillNameSchema.parse('a'.repeat(65))).toThrow()
  })

  it('accepts names exactly 64 characters', () => {
    const name = 'a'.repeat(64)
    expect(SkillNameSchema.parse(name)).toBe(name)
  })
})

describe('SkillDescriptionSchema', () => {
  it('accepts valid descriptions', () => {
    expect(SkillDescriptionSchema.parse('A simple skill')).toBe('A simple skill')
  })

  it('rejects empty descriptions', () => {
    expect(() => SkillDescriptionSchema.parse('')).toThrow()
  })

  it('rejects descriptions over 1024 characters', () => {
    expect(() => SkillDescriptionSchema.parse('a'.repeat(1025))).toThrow()
  })
})

describe('TemplateTypeSchema', () => {
  const validTypes = ['reactive', 'autonomous', 'suite', 'workflow', 'mcp-integration', 'knowledge']

  it.each(validTypes)('accepts "%s"', (type) => {
    expect(TemplateTypeSchema.parse(type)).toBe(type)
  })

  it('rejects invalid template types', () => {
    expect(() => TemplateTypeSchema.parse('invalid')).toThrow()
  })
})

describe('AutonomyModeSchema', () => {
  it.each(['reactive', 'proactive', 'hybrid'])('accepts "%s"', (mode) => {
    expect(AutonomyModeSchema.parse(mode)).toBe(mode)
  })
})

describe('PlatformSchema', () => {
  it.each(['claude-code', 'openclaw', 'codex', 'copilot', 'generic', 'all'])('accepts "%s"', (platform) => {
    expect(PlatformSchema.parse(platform)).toBe(platform)
  })
})

describe('PipelinePhaseSchema', () => {
  const phases = ['discovery', 'design', 'architecture', 'activation', 'implementation', 'security', 'testing', 'packaging']

  it('accepts all 8 pipeline phases', () => {
    for (const phase of phases) {
      expect(PipelinePhaseSchema.parse(phase)).toBe(phase)
    }
  })

  it('has exactly 8 phases', () => {
    expect(PipelinePhaseSchema.options).toHaveLength(8)
  })
})

describe('SeveritySchema', () => {
  it.each(['critical', 'high', 'medium', 'low', 'info'])('accepts "%s"', (severity) => {
    expect(SeveritySchema.parse(severity)).toBe(severity)
  })
})

describe('SkillConfigSchema', () => {
  const validConfig = {
    name: 'my-skill',
    userDescription: 'Monitor API health',
    templateType: 'reactive',
    outputPath: './output',
  }

  it('parses valid config with defaults', () => {
    const result = SkillConfigSchema.parse(validConfig)
    expect(result.name).toBe('my-skill')
    expect(result.autonomyMode).toBe('reactive')
    expect(result.platforms).toEqual(['claude-code'])
    expect(result.strictValidation).toBe(true)
    expect(result.includeAntiPatterns).toBe(true)
    expect(result.includeErrorHandling).toBe(true)
    expect(result.runSecurityScan).toBe(true)
    expect(result.generateAiBom).toBe(true)
  })

  it('rejects config without required fields', () => {
    expect(() => SkillConfigSchema.parse({})).toThrow()
    expect(() => SkillConfigSchema.parse({ name: 'x' })).toThrow()
  })

  it('accepts optional heartbeat config', () => {
    const result = SkillConfigSchema.parse({
      ...validConfig,
      heartbeat: { intervalMinutes: 30 },
    })
    expect(result.heartbeat?.intervalMinutes).toBe(30)
  })
})

describe('SkillFrontmatterSchema', () => {
  it('parses valid frontmatter', () => {
    const result = SkillFrontmatterSchema.parse({
      name: 'my-skill',
      description: 'A test skill',
    })
    expect(result.name).toBe('my-skill')
    expect(result.description).toBe('A test skill')
  })

  it('accepts optional fields', () => {
    const result = SkillFrontmatterSchema.parse({
      name: 'my-skill',
      description: 'A test skill',
      license: 'MIT',
      compatibility: 'Claude Code',
      metadata: { version: '1.0' },
    })
    expect(result.license).toBe('MIT')
    expect(result.metadata?.version).toBe('1.0')
  })
})

describe('StrictSkillFrontmatterSchema', () => {
  it('requires description >= 50 characters', () => {
    expect(() =>
      StrictSkillFrontmatterSchema.parse({
        name: 'my-skill',
        description: 'Too short',
      }),
    ).toThrow()
  })

  it('requires description with action and trigger verbs', () => {
    const result = StrictSkillFrontmatterSchema.parse({
      name: 'my-skill',
      description: 'Use this skill to generate comprehensive API documentation when building REST endpoints',
    })
    expect(result.name).toBe('my-skill')
  })

  it('rejects description missing trigger words', () => {
    expect(() =>
      StrictSkillFrontmatterSchema.parse({
        name: 'my-skill',
        description: 'This skill generates comprehensive API documentation from REST endpoint definitions and schemas',
      }),
    ).toThrow()
  })
})

describe('RiskScoreSchema', () => {
  it('accepts valid risk scores', () => {
    expect(RiskScoreSchema.parse({ score: 0, level: 'safe', passesValidation: true })).toBeDefined()
    expect(RiskScoreSchema.parse({ score: 100, level: 'critical', passesValidation: false })).toBeDefined()
  })

  it('rejects scores outside 0-100', () => {
    expect(() => RiskScoreSchema.parse({ score: -1, level: 'safe', passesValidation: true })).toThrow()
    expect(() => RiskScoreSchema.parse({ score: 101, level: 'critical', passesValidation: false })).toThrow()
  })
})
