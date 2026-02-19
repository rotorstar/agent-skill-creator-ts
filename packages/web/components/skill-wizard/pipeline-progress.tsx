'use client'

interface ProgressEvent {
  phase: string
  phaseNumber: number
  status: string
  message: string
  percentage: number
}

const PHASE_NAMES: Record<string, string> = {
  discovery: 'Discovery',
  design: 'Design',
  architecture: 'Architecture',
  activation: 'Activation',
  implementation: 'Implementation',
  security: 'Security',
  testing: 'Testing',
  packaging: 'Packaging',
  scan: 'Security Scan',
}

export function PipelineProgress({ events }: { events: ProgressEvent[] }) {
  const latest = events[events.length - 1]
  const percentage = latest?.percentage ?? 0

  // Group events by phase (show latest status per phase)
  const phaseMap = new Map<string, ProgressEvent>()
  for (const event of events) {
    phaseMap.set(event.phase, event)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Generating Skill...</h2>
        <p className="mt-1 text-sm text-zinc-600">{latest?.message ?? 'Starting pipeline...'}</p>
      </div>

      {/* Progress bar */}
      <div className="h-2 rounded-full bg-zinc-200 overflow-hidden">
        <div
          className="h-full rounded-full bg-blue-500 transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Phase list */}
      <div className="space-y-2">
        {Array.from(phaseMap.entries()).map(([phase, event]) => (
          <div key={phase} className="flex items-center gap-3 text-sm">
            <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs ${
              event.status === 'completed'
                ? 'bg-green-100 text-green-600'
                : 'bg-blue-100 text-blue-600 animate-pulse'
            }`}>
              {event.status === 'completed' ? '\u2713' : event.phaseNumber}
            </span>
            <span className={event.status === 'completed' ? 'text-zinc-500' : 'text-zinc-900'}>
              {PHASE_NAMES[phase] ?? phase}
            </span>
            <span className="text-xs text-zinc-400">{event.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
