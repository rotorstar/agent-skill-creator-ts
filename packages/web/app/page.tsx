import Link from 'next/link'

export default function DashboardPage() {
  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-2 text-zinc-600">
          Create production-ready Agent Skills following the agentskills.io open standard.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/skills/new"
          className="group rounded-lg border border-zinc-200 p-6 hover:border-zinc-400 transition-colors"
        >
          <h3 className="font-semibold group-hover:text-blue-600 transition-colors">
            Create Skill
          </h3>
          <p className="mt-2 text-sm text-zinc-600">
            Generate a new skill from description using the 8-phase pipeline.
          </p>
        </Link>

        <Link
          href="/skills"
          className="group rounded-lg border border-zinc-200 p-6 hover:border-zinc-400 transition-colors"
        >
          <h3 className="font-semibold group-hover:text-blue-600 transition-colors">
            Browse Skills
          </h3>
          <p className="mt-2 text-sm text-zinc-600">
            View, validate, and scan existing skills.
          </p>
        </Link>

        <Link
          href="/security"
          className="group rounded-lg border border-zinc-200 p-6 hover:border-zinc-400 transition-colors"
        >
          <h3 className="font-semibold group-hover:text-blue-600 transition-colors">
            Security Dashboard
          </h3>
          <p className="mt-2 text-sm text-zinc-600">
            OWASP ASI01-10 coverage and AI-BOM viewer.
          </p>
        </Link>
      </div>

      {/* Info */}
      <div className="rounded-lg border border-zinc-200 p-6">
        <h2 className="text-lg font-semibold">8-Phase Pipeline</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-sm">
          {[
            { num: 1, name: 'Discovery', desc: 'APIs & tools' },
            { num: 2, name: 'Design', desc: 'Capabilities' },
            { num: 3, name: 'Architecture', desc: 'Structure' },
            { num: 4, name: 'Activation', desc: 'Frontmatter' },
            { num: 5, name: 'Implementation', desc: 'SKILL.md' },
            { num: 6, name: 'Security', desc: 'OWASP ASI' },
            { num: 7, name: 'Testing', desc: 'Validation' },
            { num: 8, name: 'Packaging', desc: 'AI-BOM' },
          ].map((phase) => (
            <div key={phase.num} className="rounded border border-zinc-200 p-3">
              <div className="text-xs text-zinc-500">Phase {phase.num}</div>
              <div className="font-medium">{phase.name}</div>
              <div className="text-xs text-zinc-500">{phase.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Template Types */}
      <div className="rounded-lg border border-zinc-200 p-6">
        <h2 className="text-lg font-semibold">Template Types</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 text-sm">
          {[
            { name: 'Reactive', desc: 'On-demand, user-triggered' },
            { name: 'Autonomous', desc: 'Heartbeat + cron scheduling' },
            { name: 'Workflow', desc: 'Multi-step with checkpoints' },
            { name: 'Suite', desc: 'Multiple related sub-skills' },
            { name: 'MCP Integration', desc: 'MCP server tool schemas' },
            { name: 'Knowledge', desc: 'Pure documentation' },
          ].map((t) => (
            <div key={t.name} className="rounded border border-zinc-200 p-3">
              <div className="font-medium">{t.name}</div>
              <div className="text-xs text-zinc-500">{t.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
