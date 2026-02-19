# SKILL.md Template Reference

## Minimal (knowledge template)

```markdown
---
name: my-knowledge-skill
description: Provides expertise on topic X. Use when the agent needs to understand X.
---

# My Knowledge Skill

Comprehensive knowledge about topic X.

## When to Use

Use this skill when:
- Agent needs domain knowledge about X
- Questions involve X concepts

## Key Concepts

[Domain knowledge here]
```

## Standard (reactive template)

```markdown
---
name: my-reactive-skill
description: Does X when asked. Use when user wants Y.
---

# My Reactive Skill

Description of what this skill does.

## When to Use

Use this skill when:
- User asks for X
- Task requires Y

## How It Works

This skill uses the **reactive** pattern.
Scripts in `scripts/` execute the task.

## Examples

### Basic Usage
> "Do X for me"

## Error Handling

| Error | Cause | Resolution |
|-------|-------|------------|
| ... | ... | ... |

## Anti-Patterns

### What NOT to Do
- Do NOT ...
```

## Autonomous (with HEARTBEAT.md)

```markdown
---
name: my-autonomous-skill
description: Monitors X and alerts on changes. Use for continuous monitoring.
metadata:
  generator: agent-skill-creator-ts
---

# My Autonomous Skill

Monitors X proactively via heartbeat scheduling.

## When to Use

Use this skill when:
- Continuous monitoring needed
- Automated alerts required

## How It Works

This skill uses the **autonomous** pattern.
See [HEARTBEAT.md](HEARTBEAT.md) for configuration.

## Examples
...

## Error Handling
...

## Anti-Patterns
...
```
