import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync } from 'node:fs'
import { join, basename, relative } from 'node:path'
import { createHash } from 'node:crypto'
import { scanSkill, type ScanOptions } from '../security/scanner'
import { generateAiBom } from '../security/ai-bom-generator'
import type { SecurityReport } from '../schemas/security-report'
import type { AiBom } from '../schemas/ai-bom'

export interface PackageOptions {
  /** Output directory for the package (default: same as skillPath parent) */
  outputDir?: string
  /** Run security scan before packaging (default: true) */
  runScan?: boolean
  /** Security scan options */
  scanOptions?: ScanOptions
  /** Include AI-BOM in package (default: true) */
  includeAiBom?: boolean
  /** Target platform for platform-specific packaging */
  platform?: 'claude-code' | 'openclaw' | 'generic'
}

export interface PackageResult {
  /** Path to the generated package directory */
  packagePath: string
  /** Security report (if scan was run) */
  securityReport?: SecurityReport
  /** AI-BOM document */
  aiBom?: AiBom
  /** All files included in the package */
  files: string[]
  /** Total package size in bytes */
  totalSize: number
  /** Package passed security validation */
  passesValidation: boolean
}

/**
 * Package a skill directory for distribution.
 * Runs security scan, generates AI-BOM, and creates distributable package.
 */
export async function packageSkill(
  skillPath: string,
  options: PackageOptions = {},
): Promise<PackageResult> {
  const {
    outputDir,
    runScan = true,
    scanOptions = {},
    includeAiBom = true,
    platform = 'generic',
  } = options

  const skillName = basename(skillPath)

  // Validate skill exists
  if (!existsSync(skillPath)) {
    throw new Error(`Skill directory not found: ${skillPath}`)
  }
  if (!existsSync(join(skillPath, 'SKILL.md'))) {
    throw new Error(`Missing SKILL.md in: ${skillPath}`)
  }

  // Run security scan
  let securityReport: SecurityReport | undefined
  if (runScan) {
    securityReport = await scanSkill(skillPath, scanOptions)
  }

  // Generate AI-BOM
  let aiBom: AiBom | undefined
  if (includeAiBom) {
    aiBom = generateAiBom(skillPath, securityReport)
  }

  // Determine output location
  const targetDir = outputDir ?? join(skillPath, '..')
  const packageDir = join(targetDir, `${skillName}.skill`)
  mkdirSync(packageDir, { recursive: true })

  // Collect and copy all skill files
  const files: string[] = []
  let totalSize = 0

  const copyRecursive = (srcDir: string, destDir: string, relBase: string): void => {
    const entries = readdirSync(srcDir)
    for (const entry of entries) {
      // Skip hidden files and output artifacts
      if (entry.startsWith('.') || entry.endsWith('.skill')) continue

      const srcPath = join(srcDir, entry)
      const destPath = join(destDir, entry)
      const stat = statSync(srcPath)

      if (stat.isDirectory()) {
        mkdirSync(destPath, { recursive: true })
        copyRecursive(srcPath, destPath, relBase)
      } else if (stat.isFile()) {
        const content = readFileSync(srcPath)
        writeFileSync(destPath, content)
        const relPath = relative(relBase, srcPath)
        files.push(relPath)
        totalSize += stat.size
      }
    }
  }

  copyRecursive(skillPath, packageDir, skillPath)

  // Write AI-BOM
  if (aiBom) {
    const bomPath = join(packageDir, 'ai-bom.json')
    const bomContent = JSON.stringify(aiBom, null, 2)
    writeFileSync(bomPath, bomContent, 'utf-8')
    files.push('ai-bom.json')
    totalSize += Buffer.byteLength(bomContent, 'utf-8')
  }

  // Write security report
  if (securityReport) {
    const reportPath = join(packageDir, 'security-report.json')
    const reportContent = JSON.stringify(securityReport, null, 2)
    writeFileSync(reportPath, reportContent, 'utf-8')
    files.push('security-report.json')
    totalSize += Buffer.byteLength(reportContent, 'utf-8')
  }

  // Write platform manifest
  const manifest = buildPlatformManifest(skillName, platform, files, securityReport)
  const manifestPath = join(packageDir, 'manifest.json')
  const manifestContent = JSON.stringify(manifest, null, 2)
  writeFileSync(manifestPath, manifestContent, 'utf-8')
  files.push('manifest.json')
  totalSize += Buffer.byteLength(manifestContent, 'utf-8')

  // Generate checksums file
  const checksums = generateChecksums(packageDir, files)
  const checksumPath = join(packageDir, 'CHECKSUMS.sha256')
  writeFileSync(checksumPath, checksums, 'utf-8')
  files.push('CHECKSUMS.sha256')
  totalSize += Buffer.byteLength(checksums, 'utf-8')

  return {
    packagePath: packageDir,
    securityReport,
    aiBom,
    files,
    totalSize,
    passesValidation: securityReport?.riskScore.passesValidation ?? true,
  }
}

interface PlatformManifest {
  format: string
  version: string
  skillName: string
  platform: string
  generatedAt: string
  generatedBy: string
  files: string[]
  security: {
    scanned: boolean
    riskLevel: string
    passesValidation: boolean
  }
}

function buildPlatformManifest(
  skillName: string,
  platform: string,
  files: string[],
  securityReport?: SecurityReport,
): PlatformManifest {
  return {
    format: 'agentskills.io',
    version: '1.0.0',
    skillName,
    platform,
    generatedAt: new Date().toISOString(),
    generatedBy: 'agent-skill-creator-ts@1.0.0',
    files,
    security: {
      scanned: !!securityReport,
      riskLevel: securityReport?.riskScore.level ?? 'unknown',
      passesValidation: securityReport?.riskScore.passesValidation ?? true,
    },
  }
}

function generateChecksums(baseDir: string, files: string[]): string {
  const lines: string[] = []

  for (const file of files) {
    // Skip the checksums file itself
    if (file === 'CHECKSUMS.sha256') continue

    const filePath = join(baseDir, file)
    if (!existsSync(filePath)) continue

    const content = readFileSync(filePath)
    const hash = createHash('sha256').update(content).digest('hex')
    lines.push(`${hash}  ${file}`)
  }

  return lines.join('\n') + '\n'
}
