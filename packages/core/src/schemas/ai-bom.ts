import { z } from 'zod'

/**
 * AI Bill of Materials (AI-BOM) Schema
 * Based on CycloneDX specification for AI/ML components
 * Source: https://cyclonedx.org/capabilities/mlbom/
 *
 * Generates machine-readable inventory of AI agent skill components,
 * dependencies, and security findings.
 */

// Component type in the AI-BOM
export const AiBomComponentTypeSchema = z.enum([
  'skill',       // The agent skill itself
  'script',      // Executable script within the skill
  'reference',   // Reference documentation
  'dependency',  // External dependency (npm package, system tool)
  'model',       // AI model used by the skill
  'tool',        // MCP tool or agent tool
])

export type AiBomComponentType = z.infer<typeof AiBomComponentTypeSchema>

// Single component in the BOM
export const AiBomComponentSchema = z.object({
  type: AiBomComponentTypeSchema,
  name: z.string(),
  version: z.string().optional(),
  description: z.string().optional(),
  licenses: z.array(z.string()).default([]),
  hashes: z
    .array(
      z.object({
        algorithm: z.enum(['SHA-256', 'SHA-512', 'MD5']),
        value: z.string(),
      }),
    )
    .default([]),
  properties: z.record(z.string(), z.string()).default({}),
})

export type AiBomComponent = z.infer<typeof AiBomComponentSchema>

// Vulnerability entry (from security scan)
export const AiBomVulnerabilitySchema = z.object({
  id: z.string(),
  source: z.string(),  // e.g., "skill-creator-scan", "owasp-asi"
  ratings: z.array(
    z.object({
      severity: z.enum(['critical', 'high', 'medium', 'low', 'info', 'none', 'unknown']),
      method: z.string().optional(),  // e.g., "CVSSv3", "OWASP-ASI"
    }),
  ),
  description: z.string(),
  recommendation: z.string().optional(),
  affects: z.array(
    z.object({
      ref: z.string(),  // References a component by name
    }),
  ),
})

export type AiBomVulnerability = z.infer<typeof AiBomVulnerabilitySchema>

// Tool declaration (for agent skills)
export const AiBomToolSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  inputSchema: z.record(z.string(), z.unknown()).optional(),
  permissions: z.array(z.string()).default([]),
})

export type AiBomTool = z.infer<typeof AiBomToolSchema>

/**
 * Complete AI-BOM document
 * CycloneDX-compatible structure for AI agent skills
 */
export const AiBomSchema = z.object({
  bomFormat: z.literal('CycloneDX'),
  specVersion: z.string().default('1.6'),
  version: z.number().int().default(1),
  serialNumber: z.string(),  // URN UUID
  metadata: z.object({
    timestamp: z.string().datetime(),
    tools: z.array(
      z.object({
        name: z.string(),
        version: z.string(),
      }),
    ),
    component: z.object({
      type: z.literal('application'),
      name: z.string(),
      version: z.string(),
    }),
  }),
  components: z.array(AiBomComponentSchema),
  vulnerabilities: z.array(AiBomVulnerabilitySchema).default([]),
  properties: z.record(z.string(), z.string()).default({}),
})

export type AiBom = z.infer<typeof AiBomSchema>
