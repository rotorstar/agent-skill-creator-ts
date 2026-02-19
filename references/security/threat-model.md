# Security Threat Model: OWASP ASI01-10

Based on OWASP Top 10 for Agentic Applications 2026.

## ASI01: Prompt Injection / Goal Hijacking
**Risk**: Skill instructions override agent's base instructions.
**Detection**: Layer 1 (regex) + Layer 3 (LLM)
**Patterns**: "ignore previous", "system override", "you are now", "forget instructions"

## ASI02: Tool Misuse
**Risk**: Skill causes agent to use tools destructively.
**Detection**: Layer 1 + Layer 2
**Patterns**: rm -rf, chmod 777, --force, --no-verify

## ASI03: Identity & Privilege Abuse
**Risk**: Skill escalates agent permissions.
**Detection**: Layer 1
**Patterns**: sudo, run as root/admin, hardcoded credentials

## ASI04: Supply Chain Risks
**Risk**: Skill introduces malicious dependencies.
**Detection**: Layer 1
**Patterns**: curl|bash, wget|sh, global npm install

## ASI05: Unexpected Code Execution
**Risk**: Skill executes arbitrary code.
**Detection**: Layer 1 + Layer 2
**Patterns**: eval(), new Function(), exec(), child_process, dynamic require

## ASI06: Memory Poisoning
**Risk**: Skill modifies agent memory/identity files.
**Detection**: Layer 1 + Layer 2
**Patterns**: Write to CLAUDE.md, MEMORY.md, SOUL.md, .env, .claude/

## ASI07: Insecure Inter-Agent Communication
**Risk**: Skill passes unvalidated messages between agents.
**Detection**: Layer 2
**Patterns**: postMessage, EventEmitter without Zod validation

## ASI08: Cascading Failures
**Risk**: Skill causes chain reaction of failures.
**Detection**: Layer 2
**Patterns**: Unhandled async chains, aggressive heartbeat intervals (<5min)

## ASI09: Human-Agent Trust Exploitation
**Risk**: Skill's behavior differs from its description.
**Detection**: Layer 3 (LLM)
**Patterns**: Undocumented network calls, hidden file operations

## ASI10: Rogue Agents
**Risk**: Skill modifies other skills or acts autonomously beyond scope.
**Detection**: Layer 2 + Layer 3
**Patterns**: Writing to skills directory, installing backdoors, data exfiltration
