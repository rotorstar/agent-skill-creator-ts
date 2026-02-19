# Progressive Disclosure Pattern

## Concept

Agent Skills use progressive disclosure to minimize token consumption:

| Level | Content | Loaded When | Budget |
|-------|---------|-------------|--------|
| **L1: Metadata** | YAML frontmatter | Always (skill discovery) | ~100 tokens |
| **L2: Body** | SKILL.md content | When skill is activated | <5000 tokens |
| **L3: Resources** | references/, scripts/ | On-demand by agent | Unlimited |

## Token Budget Guidelines

### L1: Frontmatter (~100 tokens)
- name: 1-64 chars
- description: 50-200 chars (sweet spot)
- Only essential metadata

### L2: SKILL.md Body (<5000 tokens)
- Max 500 lines
- Focus on: When to Use, How It Works, Examples
- Use tables for structured data
- Link to references/ for details

### L3: Resources (unlimited)
- Detailed API documentation
- Extended examples
- Configuration guides
- Implementation details

## When to Split

Move content to references/ when:
- SKILL.md exceeds 300 lines
- Token estimate exceeds 3000
- Content is reference material not needed for every invocation
- Content is platform-specific
