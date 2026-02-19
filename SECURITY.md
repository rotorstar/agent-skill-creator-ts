# Security Policy

## Reporting Vulnerabilities

If you discover a security vulnerability in Agent Skill Creator, please report it responsibly:

1. **Do not** open a public GitHub Issue
2. Use [GitHub Security Advisories](https://github.com/rotorstar/agent-skill-creator-ts/security/advisories/new) to report the vulnerability privately
3. Include a description, reproduction steps, and potential impact
4. Allow reasonable time for a fix before public disclosure

## Scanner Scope

The built-in 3-layer security scanner analyzes **generated Agent Skills** (SKILL.md, scripts, references) for threats defined in the OWASP Top 10 for Agentic Applications (ASI01-10).

### What the Scanner Covers

- **Prompt injection patterns** -- "ignore previous", "system override", role manipulation
- **Dangerous shell commands** -- `rm -rf`, `chmod 777`, `curl | bash`, `eval`
- **Credential exposure** -- API keys, tokens, passwords, AWS credentials, JWTs
- **Code execution vectors** -- `eval()`, `new Function()`, `child_process`, dynamic imports
- **Memory poisoning** -- Unauthorized writes to CLAUDE.md, MEMORY.md, .env files
- **Dataflow analysis** -- Permission chains, tool usage patterns, inter-agent communication
- **Behavioral patterns** -- Cascading failures, excessive tool access, privilege escalation

### What the Scanner Does NOT Cover

- **Runtime behavior** -- The scanner analyzes static content, not execution behavior
- **Third-party dependencies** -- npm package vulnerabilities are not scanned (use `npm audit`)
- **Network security** -- No network traffic analysis or endpoint scanning
- **LLM model behavior** -- Layer 3 (LLM Inspection) analyzes skill content, not model outputs

### Layer 3 Limitations

LLM Inspection (Layer 3) requires a Claude API key and is **disabled by default**. When enabled, it provides additional detection for social engineering and deceptive instructions that bypass regex patterns. However, LLM analysis is probabilistic and may produce false positives or miss novel attack patterns.

## OWASP Reference

The scanner maps findings to the [OWASP Top 10 for Agentic Applications](https://owasp.org/www-project-top-10-for-large-language-model-applications/):

| ID | Threat |
|----|--------|
| ASI01 | Prompt Injection / Goal Hijacking |
| ASI02 | Tool Misuse |
| ASI03 | Identity & Privilege Abuse |
| ASI04 | Supply Chain Risks |
| ASI05 | Unexpected Code Execution |
| ASI06 | Memory Poisoning |
| ASI07 | Insecure Inter-Agent Communication |
| ASI08 | Cascading Failures |
| ASI09 | Human-Agent Trust Exploitation |
| ASI10 | Rogue Agents |

## Risk Scoring

Skills that score above 30 (High or Critical) fail validation and should not be deployed without review:

| Score | Level | Action |
|-------|-------|--------|
| 0 | Safe | Deploy freely |
| 1-10 | Low | Review optional |
| 11-30 | Medium | Review recommended |
| 31-60 | High | Do not deploy without fixes |
| 61-100 | Critical | Immediate remediation required |
