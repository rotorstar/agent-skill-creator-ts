import type {
  SkillConfig,
  PipelinePhase,
  PipelineProgress,
  SkillDirectory,
} from '../schemas/skill-config'

/**
 * 8-Phase Skill Generation Pipeline
 *
 * Phase 1: Discovery    - Research APIs, npm packages
 * Phase 2: Design       - Determine capabilities + autonomy mode
 * Phase 3: Architecture - Plan directory structure (agentskills.io)
 * Phase 4: Activation   - Optimize description field (max 1024 chars)
 * Phase 5: Implementation - Generate SKILL.md body + scripts + references
 * Phase 6: Security     - Run 3-layer security scan
 * Phase 7: Testing      - Validate structure + spec compliance
 * Phase 8: Packaging    - Create platform-specific packages
 */

export type ProgressCallback = (progress: PipelineProgress) => void

const PHASES: readonly PipelinePhase[] = [
  'discovery',
  'design',
  'architecture',
  'activation',
  'implementation',
  'security',
  'testing',
  'packaging',
] as const

export interface PipelineResult {
  success: boolean
  skillDirectory: SkillDirectory | null
  errors: string[]
  duration: number
}

export interface PhaseContext {
  config: SkillConfig
  onProgress: ProgressCallback
  // Accumulated state across phases
  discoveryResult?: DiscoveryResult
  designResult?: DesignResult
  architectureResult?: ArchitectureResult
  activationResult?: ActivationResult
  implementationResult?: ImplementationResult
  securityResult?: SecurityResult
  testingResult?: TestingResult
}

// Phase result types
export interface DiscoveryResult {
  apis: Array<{ name: string; url: string; description: string }>
  packages: Array<{ name: string; version: string; description: string }>
  recommendations: string[]
}

export interface DesignResult {
  capabilities: string[]
  autonomyMode: 'reactive' | 'proactive' | 'hybrid'
  templateType: string
  useCases: string[]
}

export interface ArchitectureResult {
  fileTree: string[]
  tokenBudget: { frontmatter: number; body: number; references: number }
  directories: string[]
}

export interface ActivationResult {
  name: string
  description: string
  frontmatterYaml: string
}

export interface ImplementationResult {
  skillMdContent: string
  scripts: Array<{ path: string; content: string }>
  references: Array<{ path: string; content: string }>
  heartbeatMd?: string
}

export interface SecurityResult {
  passed: boolean
  findings: Array<{ severity: string; message: string }>
}

export interface TestingResult {
  passed: boolean
  validationErrors: string[]
}

function emitProgress(
  onProgress: ProgressCallback,
  phase: PipelinePhase,
  status: PipelineProgress['status'],
  message: string,
  percentage: number,
): void {
  onProgress({
    phase,
    phaseNumber: PHASES.indexOf(phase) + 1,
    status,
    message,
    percentage,
  })
}

/**
 * Run the complete 8-phase pipeline
 */
export async function runPipeline(
  config: SkillConfig,
  onProgress: ProgressCallback = () => {},
): Promise<PipelineResult> {
  const startTime = Date.now()
  const errors: string[] = []

  const ctx: PhaseContext = { config, onProgress }

  try {
    // Phase 1: Discovery
    emitProgress(onProgress, 'discovery', 'in-progress', 'Researching APIs and packages...', 5)
    const { runDiscovery } = await import('./phase-1-discovery')
    ctx.discoveryResult = await runDiscovery(ctx)
    emitProgress(onProgress, 'discovery', 'completed', 'Discovery complete', 12)

    // Phase 2: Design
    emitProgress(onProgress, 'design', 'in-progress', 'Designing capabilities...', 15)
    const { runDesign } = await import('./phase-2-design')
    ctx.designResult = await runDesign(ctx)
    emitProgress(onProgress, 'design', 'completed', 'Design complete', 25)

    // Phase 3: Architecture
    emitProgress(onProgress, 'architecture', 'in-progress', 'Planning directory structure...', 28)
    const { runArchitecture } = await import('./phase-3-architecture')
    ctx.architectureResult = await runArchitecture(ctx)
    emitProgress(onProgress, 'architecture', 'completed', 'Architecture planned', 35)

    // Phase 4: Activation
    emitProgress(onProgress, 'activation', 'in-progress', 'Optimizing description field...', 38)
    const { runActivation } = await import('./phase-4-activation')
    ctx.activationResult = await runActivation(ctx)
    emitProgress(onProgress, 'activation', 'completed', 'Frontmatter optimized', 45)

    // Phase 5: Implementation
    emitProgress(onProgress, 'implementation', 'in-progress', 'Generating SKILL.md and scripts...', 48)
    const { runImplementation } = await import('./phase-5-implementation')
    ctx.implementationResult = await runImplementation(ctx)
    emitProgress(onProgress, 'implementation', 'completed', 'Implementation generated', 65)

    // Phase 6: Security
    emitProgress(onProgress, 'security', 'in-progress', 'Running 3-layer security scan...', 68)
    const { runSecurity } = await import('./phase-6-security')
    ctx.securityResult = await runSecurity(ctx)
    if (!ctx.securityResult.passed) {
      const criticals = ctx.securityResult.findings.filter((f) => f.severity === 'critical')
      if (criticals.length > 0) {
        errors.push(`Security scan found ${criticals.length} critical issue(s)`)
      }
    }
    emitProgress(onProgress, 'security', 'completed', 'Security scan complete', 78)

    // Phase 7: Testing
    emitProgress(onProgress, 'testing', 'in-progress', 'Validating spec compliance...', 80)
    const { runTesting } = await import('./phase-7-testing')
    ctx.testingResult = await runTesting(ctx)
    if (!ctx.testingResult.passed) {
      errors.push(...ctx.testingResult.validationErrors)
    }
    emitProgress(onProgress, 'testing', 'completed', 'Validation complete', 90)

    // Phase 8: Packaging
    emitProgress(onProgress, 'packaging', 'in-progress', 'Creating platform packages...', 92)
    const { runPackaging } = await import('./phase-8-packaging')
    const skillDirectory = await runPackaging(ctx)
    emitProgress(onProgress, 'packaging', 'completed', 'Packaging complete', 100)

    return {
      success: errors.length === 0,
      skillDirectory,
      errors,
      duration: Date.now() - startTime,
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    errors.push(`Pipeline failed: ${message}`)
    return {
      success: false,
      skillDirectory: null,
      errors,
      duration: Date.now() - startTime,
    }
  }
}
