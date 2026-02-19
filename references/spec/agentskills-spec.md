# agentskills.io Specification Summary

## Skill Directory Structure

```
my-skill/
  SKILL.md          # Required: Metadata + instructions
  HEARTBEAT.md      # Optional: Autonomous scheduling
  scripts/          # Optional: Executable code
  references/       # Optional: Extended knowledge
  assets/           # Optional: Static files
```

## SKILL.md Format

### YAML Frontmatter (Required)

```yaml
---
name: my-skill              # Required: 1-64 chars, kebab-case
description: What it does    # Required: 1-1024 chars
license: MIT                 # Optional: SPDX identifier
compatibility: Claude Code   # Optional: Target platforms
metadata:                    # Optional: Key-value pairs
  key: value
allowed-tools:               # Optional: Tool permissions
  - Read
  - Write
  - Bash
---
```

### Name Rules
- 1-64 characters
- Lowercase letters, numbers, hyphens only
- Must start and end with alphanumeric
- No consecutive hyphens
- Must match directory name

### Description Rules
- 1-1024 characters
- Should explain what the skill does AND when to use it
- Recommended minimum 50 characters

## Progressive Disclosure

| Level | Content | Budget |
|-------|---------|--------|
| Metadata | Frontmatter YAML | ~100 tokens |
| Body | SKILL.md content | <500 lines, <5000 tokens |
| Resources | references/, scripts/ | On-demand, unlimited |

## Body Sections (Recommended)

1. `# Title` - Skill name in title case
2. `## When to Use` - Trigger conditions
3. `## How It Works` - Mechanism overview
4. `## Examples` - Usage examples with quotes
5. `## Error Handling` - Error table
6. `## Anti-Patterns` - What NOT to do
