import Link from 'next/link'

export default function SkillsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Skills</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Browse and manage generated skills.
          </p>
        </div>
        <Link
          href="/skills/new"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
        >
          Create Skill
        </Link>
      </div>

      <div className="rounded-lg border border-zinc-200 p-12 text-center">
        <p className="text-zinc-500">No skills generated yet.</p>
        <p className="mt-2 text-sm text-zinc-400">
          Create your first skill using the{' '}
          <Link href="/skills/new" className="text-blue-600 hover:underline">
            wizard
          </Link>{' '}
          or the CLI: <code className="text-xs bg-zinc-100 px-2 py-0.5 rounded">skill-creator init my-skill</code>
        </p>
      </div>
    </div>
  )
}
