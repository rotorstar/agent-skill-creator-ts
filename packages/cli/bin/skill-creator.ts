#!/usr/bin/env tsx
import { defineCommand, runMain } from 'citty'

const main = defineCommand({
  meta: {
    name: 'skill-creator',
    version: '1.0.0',
    description: 'Create production-ready Agent Skills (agentskills.io)',
  },
  subCommands: {
    init: () => import('../src/commands/init.js').then((m) => m.default),
    validate: () => import('../src/commands/validate.js').then((m) => m.default),
    scan: () => import('../src/commands/scan.js').then((m) => m.default),
    package: () => import('../src/commands/package.js').then((m) => m.default),
    generate: () => import('../src/commands/generate.js').then((m) => m.default),
  },
})

runMain(main)
