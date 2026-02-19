# 8-Phase Generation Pipeline

## Phase 1: Discovery
- Analyze user description for intent
- Detect API patterns (GitHub, Slack, Database, etc.)
- Recommend packages and tools

## Phase 2: Design
- Extract capabilities from description
- Determine autonomy mode (reactive/proactive/hybrid)
- Generate use cases

## Phase 3: Architecture
- Select template type
- Plan directory structure
- Calculate token budgets (frontmatter ~100, body ~4500, refs ~10000)

## Phase 4: Activation
- Normalize name to kebab-case
- Engineer description (what + when + capabilities)
- Generate YAML frontmatter via `yaml.stringify()`

## Phase 5: Implementation
- Build SKILL.md body sections
- Generate scripts (TypeScript with Zod input schemas)
- Generate references (API guides, etc.)
- Generate HEARTBEAT.md for autonomous skills

## Phase 6: Security
- Layer 1: Static Analysis (AST + Regex)
- Layer 2: Behavioral Analysis (Dataflow)
- Layer 3: LLM Inspection (Claude, optional)
- Map findings to OWASP ASI01-10

## Phase 7: Testing
- Validate frontmatter against schema
- Check progressive disclosure limits
- Verify name conventions
- Template-specific validation

## Phase 8: Packaging
- Write files to disk
- Generate AI-BOM (CycloneDX)
- Create distributable package
- Generate checksums
