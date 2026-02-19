import { z } from 'zod'

/**
 * Skill Creator Configuration Schemas
 * Defines template types, pipeline config, and generator options
 */

// 6 template types identified from community skill analysis
export const TemplateTypeSchema = z.enum([
  'reactive',         // Standard API/tool skill with TypeScript scripts
  'autonomous',       // Proactive skill with HEARTBEAT.md + Cron (OpenClaw)
  'suite',           // Multi-skill orchestration with shared references
  'workflow',        // Checkpoint-based flow with user confirmation steps
  'mcp-integration', // MCP Server tool schema description
  'knowledge',       // Pure markdown guidance, no code
])

export type TemplateType = z.infer<typeof TemplateTypeSchema>

// Autonomy mode for skill behavior
export const AutonomyModeSchema = z.enum([
  'reactive',   // Only responds when activated by user
  'proactive',  // Can initiate actions via heartbeat/cron
  'hybrid',     // Both reactive and proactive capabilities
])

export type AutonomyMode = z.infer<typeof AutonomyModeSchema>

// Target platforms for packaging
export const PlatformSchema = z.enum([
  'claude-code',  // ~/.claude/skills/ directory
  'openclaw',     // ~/.claude/skills/ + HEARTBEAT.md
  'codex',        // .skill file for Codex CLI
  'copilot',      // .skill via VS Code
  'generic',      // .skill zip (universal)
  'all',          // Generate for all platforms
])

export type Platform = z.infer<typeof PlatformSchema>

// Pipeline phase identifiers
export const PipelinePhaseSchema = z.enum([
  'discovery',
  'design',
  'architecture',
  'activation',
  'implementation',
  'security',
  'testing',
  'packaging',
])

export type PipelinePhase = z.infer<typeof PipelinePhaseSchema>

// Pipeline progress event (emitted during generation)
export const PipelineProgressSchema = z.object({
  phase: PipelinePhaseSchema,
  phaseNumber: z.number().int().min(1).max(8),
  status: z.enum(['pending', 'in-progress', 'completed', 'failed']),
  message: z.string(),
  percentage: z.number().min(0).max(100),
  details: z.string().optional(),
})

export type PipelineProgress = z.infer<typeof PipelineProgressSchema>

// Skill generation configuration
export const SkillConfigSchema = z.object({
  // User input
  name: z.string().min(1),
  userDescription: z.string().min(1),

  // Template and autonomy
  templateType: TemplateTypeSchema,
  autonomyMode: AutonomyModeSchema.default('reactive'),

  // Target
  platforms: z.array(PlatformSchema).default(['claude-code']),
  outputPath: z.string(),

  // Options
  strictValidation: z.boolean().default(true),
  includeAntiPatterns: z.boolean().default(true),
  includeErrorHandling: z.boolean().default(true),
  runSecurityScan: z.boolean().default(true),
  generateAiBom: z.boolean().default(true),

  // Heartbeat config (for autonomous skills)
  heartbeat: z
    .object({
      intervalMinutes: z.number().int().min(1).default(60),
      cronExpression: z.string().optional(),
    })
    .optional(),
})

export type SkillConfig = z.infer<typeof SkillConfigSchema>
/** Input type with optional defaults - use this when constructing configs */
export type SkillConfigInput = z.input<typeof SkillConfigSchema>

// Generated skill directory structure
export const SkillDirectorySchema = z.object({
  root: z.string(),
  skillMd: z.string(),          // path to SKILL.md
  scripts: z.array(z.string()).default([]),
  references: z.array(z.string()).default([]),
  assets: z.array(z.string()).default([]),
  heartbeatMd: z.string().optional(),  // HEARTBEAT.md for autonomous
})

export type SkillDirectory = z.infer<typeof SkillDirectorySchema>
