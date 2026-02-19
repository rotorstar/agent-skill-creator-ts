import type { PhaseContext } from './pipeline'
import type { SkillDirectory } from '../schemas/skill-config'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Phase 8: Packaging
 * Write generated files to disk and create platform-specific packages.
 */
export async function runPackaging(ctx: PhaseContext): Promise<SkillDirectory> {
  const { config, implementationResult, activationResult } = ctx
  if (!implementationResult) throw new Error('Phase 5 (Implementation) must run before Phase 8')
  if (!activationResult) throw new Error('Phase 4 (Activation) must run before Phase 8')

  const skillDir = join(config.outputPath, activationResult.name)

  // Create directory structure
  mkdirSync(skillDir, { recursive: true })

  const scriptPaths: string[] = []
  const referencePaths: string[] = []

  // Write SKILL.md
  const skillMdPath = join(skillDir, 'SKILL.md')
  writeFileSync(skillMdPath, implementationResult.skillMdContent, 'utf-8')

  // Write scripts
  if (implementationResult.scripts.length > 0) {
    const scriptsDir = join(skillDir, 'scripts')
    mkdirSync(scriptsDir, { recursive: true })

    for (const script of implementationResult.scripts) {
      const scriptPath = join(skillDir, script.path)
      mkdirSync(join(scriptPath, '..'), { recursive: true })
      writeFileSync(scriptPath, script.content, 'utf-8')
      scriptPaths.push(script.path)
    }
  }

  // Write references
  if (implementationResult.references.length > 0) {
    const refsDir = join(skillDir, 'references')
    mkdirSync(refsDir, { recursive: true })

    for (const ref of implementationResult.references) {
      const refPath = join(skillDir, ref.path)
      mkdirSync(join(refPath, '..'), { recursive: true })
      writeFileSync(refPath, ref.content, 'utf-8')
      referencePaths.push(ref.path)
    }
  }

  // Write HEARTBEAT.md for autonomous skills
  let heartbeatMdPath: string | undefined
  if (implementationResult.heartbeatMd) {
    heartbeatMdPath = join(skillDir, 'HEARTBEAT.md')
    writeFileSync(heartbeatMdPath, implementationResult.heartbeatMd, 'utf-8')
  }

  return {
    root: skillDir,
    skillMd: skillMdPath,
    scripts: scriptPaths,
    references: referencePaths,
    assets: [],
    heartbeatMd: heartbeatMdPath,
  }
}
