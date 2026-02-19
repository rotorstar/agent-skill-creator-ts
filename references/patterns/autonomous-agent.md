# Autonomous Agent Pattern

## HEARTBEAT.md

Autonomous skills use HEARTBEAT.md to declare scheduling:

```yaml
heartbeat:
  interval: 60        # Minutes between executions
  retries: 3          # Retry count on failure
  timeout: 30s        # Max execution time
```

Optional cron expression for precise scheduling:
```yaml
cron: "0 */2 * * *"   # Every 2 hours
```

## Check Routine

Each heartbeat cycle:
1. Check current status/state
2. Compare with last known state
3. Alert if changes detected
4. Update state for next comparison

## Best Practices

- Minimum interval: 5 minutes (prevent resource exhaustion)
- Always include retry logic with backoff
- Document all external dependencies
- Use idempotent operations
- Log state changes for debugging
