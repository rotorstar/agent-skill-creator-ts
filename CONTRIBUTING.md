# Contributing to Agent Skill Creator

Thank you for your interest in contributing! This guide covers everything you need to get started.

## Code of Conduct

This project follows the [Contributor Covenant](./CODE_OF_CONDUCT.md). By participating, you agree to uphold this code.

## How to Contribute

### Reporting Issues

- Use GitHub Issues for bug reports and feature requests
- Include reproduction steps, expected vs actual behavior, and your environment (Node.js version, OS)
- For security vulnerabilities, see [SECURITY.md](./SECURITY.md)

### Pull Requests

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/my-feature`)
3. Make your changes
4. Ensure `pnpm build && pnpm typecheck` passes
5. Submit a pull request

## Development Setup

### Prerequisites

- Node.js >= 20
- pnpm >= 10

### Getting Started

```bash
git clone https://github.com/rotorstar/agent-skill-creator-ts.git
cd agent-skill-creator-ts
pnpm install
pnpm build
```

### Common Commands

```bash
pnpm build            # Build all packages (Turborepo)
pnpm typecheck        # Type check all packages
pnpm test             # Run tests
pnpm clean            # Clean build artifacts

# Web dashboard development
pnpm --filter @skill-creator/web dev

# CLI development
pnpm --filter @skill-creator/cli dev <command>
```

## Project Structure

| Package | Path | Role |
|---------|------|------|
| `@skill-creator/core` | `packages/core/` | Schemas, generator pipeline, validator, security scanner, packager |
| `@skill-creator/cli` | `packages/cli/` | CLI interface (citty + @clack/prompts) |
| `@skill-creator/web` | `packages/web/` | Next.js 16 dashboard with SSE streaming |

Both `cli` and `web` depend on `core`. Changes to `core` affect both consumers.

## Coding Standards

### TypeScript

- **Strict mode** -- `strict: true`, `noUncheckedIndexedAccess: true`
- **No `any`** -- Use `unknown` with type guards or generics
- **Zod SSoT** -- All types derived from Zod schemas via `z.infer<typeof Schema>`. Never define types manually.

### Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| Directories | kebab-case | `skill-wizard/` |
| Files | kebab-case.ts | `validate-skill.ts` |
| Component exports | PascalCase | `WizardForm` |
| Types/Interfaces | PascalCase | `SkillConfig` |
| Constants | SCREAMING_SNAKE | `PHASE_NAMES` |

### React (Web Package)

- Server Components by default, `'use client'` only when interactive
- Tailwind CSS for styling
- No `useEffect` for data fetching

## Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new template type for RAG skills
fix: correct frontmatter validation for empty metadata
docs: update CLI commands in README
chore: bump Next.js to 16.2
refactor: simplify pipeline progress callback
```

## Adding Security Rules

Static analysis rules live in `packages/core/src/security/layers/static-analysis.ts`.

Each rule is a regex pattern mapped to a severity and OWASP ASI category:

```typescript
{
  id: 'RULE_ID',
  pattern: /your-regex-pattern/gi,
  severity: 'high',           // low | medium | high | critical
  category: 'ASI05',          // OWASP ASI01-10
  message: 'Description of what this detects',
}
```

After adding a rule, run `pnpm security-scan` against a test skill to verify detection.

## Adding Template Types

Templates live in `packages/core/src/templates/`. Each template needs:

1. A directory with `config.ts` and optional `.tmpl` files:

```
packages/core/src/templates/my-template/
  config.ts           # Template configuration
  SKILL.md.tmpl       # SKILL.md template (optional)
```

2. Register the template type in `packages/core/src/schemas/skill-config.ts` (`TemplateTypeSchema`)

3. Add the template to the index in `packages/core/src/templates/index.ts`

4. Add a UI entry in `packages/web/components/skill-wizard/wizard-form.tsx` (`TEMPLATES` array)

## Questions?

Open a GitHub Discussion or Issue. We're happy to help!
