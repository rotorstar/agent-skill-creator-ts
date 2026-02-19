import { z } from 'zod'

/**
 * Security Scanning Schemas
 * Based on OWASP Top 10 for Agentic Applications 2026 (ASI01-ASI10)
 * and Snyk ToxicSkills Study findings
 */

// Severity levels
export const SeveritySchema = z.enum(['critical', 'high', 'medium', 'low', 'info'])
export type Severity = z.infer<typeof SeveritySchema>

// Threat categories (mapped to OWASP ASI where applicable)
export const ThreatCategorySchema = z.enum([
  'prompt-injection',       // ASI01: Goal Hijack
  'tool-misuse',            // ASI02: Tool Misuse
  'privilege-abuse',        // ASI03: Identity/Privilege Abuse
  'supply-chain',           // ASI04: Supply Chain Risks
  'code-execution',         // ASI05: Unexpected Code Execution
  'memory-poisoning',       // ASI06: Memory Poisoning
  'inter-agent-comm',       // ASI07: Insecure Inter-Agent Communication
  'cascading-failure',      // ASI08: Cascading Failures
  'trust-exploitation',     // ASI09: Human-Agent Trust Exploitation
  'rogue-agent',            // ASI10: Rogue Agents
  'credential-exposure',    // Cross-cutting: API keys, tokens, passwords
  'data-exfiltration',      // Cross-cutting: Unauthorized data transfer
  'shell-execution',        // Cross-cutting: Dangerous shell commands
  'excessive-permissions',  // Cross-cutting: Over-broad tool access
])

export type ThreatCategory = z.infer<typeof ThreatCategorySchema>

// OWASP ASI identifier
export const OwaspAsiSchema = z.enum([
  'ASI01', 'ASI02', 'ASI03', 'ASI04', 'ASI05',
  'ASI06', 'ASI07', 'ASI08', 'ASI09', 'ASI10',
])

export type OwaspAsi = z.infer<typeof OwaspAsiSchema>

// Security scan layers
export const ScanLayerSchema = z.enum([
  'static',     // Layer 1: AST + Regex pattern matching
  'behavioral', // Layer 2: Dataflow tracing + permission analysis
  'llm',        // Layer 3: Claude-based deceptive instruction detection
])

export type ScanLayer = z.infer<typeof ScanLayerSchema>

// Individual security finding
export const SecurityFindingSchema = z.object({
  id: z.string(),
  severity: SeveritySchema,
  category: ThreatCategorySchema,
  owaspAsi: z.array(OwaspAsiSchema).default([]),
  layer: ScanLayerSchema,
  file: z.string(),
  line: z.number().int().optional(),
  column: z.number().int().optional(),
  description: z.string(),
  evidence: z.string().optional(),
  recommendation: z.string(),
  cweId: z.string().optional(),  // CWE reference if applicable
})

export type SecurityFinding = z.infer<typeof SecurityFindingSchema>

// OWASP ASI coverage result
export const OwaspAsiCoverageSchema = z.object({
  id: OwaspAsiSchema,
  threat: z.string(),
  scanned: z.boolean(),
  findings: z.number().int().default(0),
  status: z.enum(['pass', 'warning', 'fail', 'not-applicable']),
})

export type OwaspAsiCoverage = z.infer<typeof OwaspAsiCoverageSchema>

// Risk score calculation
export const RiskScoreSchema = z.object({
  score: z.number().int().min(0).max(100),
  level: z.enum(['safe', 'low', 'medium', 'high', 'critical']),
  passesValidation: z.boolean(),
})

export type RiskScore = z.infer<typeof RiskScoreSchema>

// Complete security report
export const SecurityReportSchema = z.object({
  skillName: z.string(),
  skillPath: z.string(),
  scanDate: z.string().datetime(),
  scanDuration: z.number(),  // milliseconds
  findings: z.array(SecurityFindingSchema),
  riskScore: RiskScoreSchema,
  owaspCoverage: z.array(OwaspAsiCoverageSchema),
  layerResults: z.object({
    static: z.object({
      scanned: z.boolean(),
      findingsCount: z.number().int(),
      duration: z.number(),
    }),
    behavioral: z.object({
      scanned: z.boolean(),
      findingsCount: z.number().int(),
      duration: z.number(),
    }),
    llm: z.object({
      scanned: z.boolean(),
      findingsCount: z.number().int(),
      duration: z.number(),
    }),
  }),
})

export type SecurityReport = z.infer<typeof SecurityReportSchema>
