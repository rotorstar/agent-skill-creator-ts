'use client'

import { useState, useCallback } from 'react'
import { PipelineProgress } from './pipeline-progress'

type WizardStep = 'config' | 'generating' | 'complete' | 'error'
type TemplateType = 'reactive' | 'autonomous' | 'workflow' | 'suite' | 'mcp-integration' | 'knowledge'

interface ProgressEvent {
  phase: string
  phaseNumber: number
  status: string
  message: string
  percentage: number
}

interface GenerationResult {
  skillPath: string
  duration: number
  security: { score: number; level: string; passesValidation: boolean }
  aiBom: { components: number; vulnerabilities: number }
}

const TEMPLATES: Array<{ value: TemplateType; label: string; desc: string }> = [
  { value: 'reactive', label: 'Reactive', desc: 'On-demand, user-triggered' },
  { value: 'autonomous', label: 'Autonomous', desc: 'Proactive with heartbeat/cron' },
  { value: 'workflow', label: 'Workflow', desc: 'Multi-step with user checkpoints' },
  { value: 'suite', label: 'Suite', desc: 'Multiple related sub-skills' },
  { value: 'mcp-integration', label: 'MCP Integration', desc: 'MCP server tool schemas' },
  { value: 'knowledge', label: 'Knowledge', desc: 'Pure documentation, no scripts' },
]

export function WizardForm() {
  const [step, setStep] = useState<WizardStep>('config')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [template, setTemplate] = useState<TemplateType>('reactive')
  const [progress, setProgress] = useState<ProgressEvent[]>([])
  const [result, setResult] = useState<GenerationResult | null>(null)
  const [errors, setErrors] = useState<string[]>([])

  const handleGenerate = useCallback(async () => {
    if (!name || !description) return

    setStep('generating')
    setProgress([])
    setErrors([])

    try {
      const response = await fetch('/api/generate/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, templateType: template }),
      })

      if (!response.ok || !response.body) {
        setErrors([`HTTP ${response.status}: ${response.statusText}`])
        setStep('error')
        return
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        let eventType = ''
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            eventType = line.slice(7)
          } else if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6))
            if (eventType === 'progress') {
              setProgress((prev) => [...prev, data as ProgressEvent])
            } else if (eventType === 'complete') {
              setResult(data as GenerationResult)
              setStep('complete')
            } else if (eventType === 'error') {
              setErrors(data.errors ?? ['Unknown error'])
              setStep('error')
            }
          }
        }
      }
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Network error'])
      setStep('error')
    }
  }, [name, description, template])

  const nameValid = /^[a-z][a-z0-9-]*[a-z0-9]$/.test(name)
  const descValid = description.length >= 10

  if (step === 'generating') {
    return <PipelineProgress events={progress} />
  }

  if (step === 'complete' && result) {
    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-green-300 bg-green-50 p-6">
          <h2 className="text-lg font-semibold text-green-700">Skill Created</h2>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-zinc-500">Path</dt>
              <dd className="font-mono text-xs">{result.skillPath}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Duration</dt>
              <dd>{result.duration}ms</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Security</dt>
              <dd className={result.security.passesValidation ? 'text-green-600' : 'text-red-600'}>
                {result.security.level} ({result.security.score}/100)
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">AI-BOM</dt>
              <dd>{result.aiBom.components} components</dd>
            </div>
          </dl>
        </div>
        <button
          onClick={() => { setStep('config'); setResult(null); setProgress([]) }}
          className="rounded-md bg-zinc-100 px-4 py-2 text-sm hover:bg-zinc-200 transition-colors"
        >
          Create Another
        </button>
      </div>
    )
  }

  if (step === 'error') {
    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-red-300 bg-red-50 p-6">
          <h2 className="text-lg font-semibold text-red-700">Generation Failed</h2>
          <ul className="mt-4 space-y-1 text-sm text-red-600">
            {errors.map((e, i) => <li key={i}>- {e}</li>)}
          </ul>
        </div>
        <button
          onClick={() => { setStep('config'); setErrors([]) }}
          className="rounded-md bg-zinc-100 px-4 py-2 text-sm hover:bg-zinc-200 transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Step 1: Name */}
      <div className="space-y-2">
        <label className="block text-sm font-medium">Skill Name</label>
        <input
          type="text"
          value={name}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.currentTarget.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
          placeholder="my-awesome-skill"
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
        {name && !nameValid && (
          <p className="text-xs text-red-600">Must be kebab-case (letters, numbers, hyphens)</p>
        )}
      </div>

      {/* Step 2: Description */}
      <div className="space-y-2">
        <label className="block text-sm font-medium">Description</label>
        <textarea
          value={description}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.currentTarget.value)}
          placeholder="What this skill does and when to use it..."
          rows={3}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
        <p className="text-xs text-zinc-500">{description.length} / 1024 characters</p>
      </div>

      {/* Step 3: Template */}
      <div className="space-y-2">
        <label className="block text-sm font-medium">Template Type</label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {TEMPLATES.map((t) => (
            <button
              key={t.value}
              onClick={() => setTemplate(t.value)}
              className={`rounded-md border p-3 text-left text-sm transition-colors ${
                template === t.value
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-zinc-300 hover:border-zinc-400'
              }`}
            >
              <div className="font-medium">{t.label}</div>
              <div className="text-xs text-zinc-500">{t.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={!nameValid || !descValid}
        className="rounded-md bg-blue-600 px-6 py-2.5 text-sm font-medium text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-500 transition-colors"
      >
        Generate Skill
      </button>
    </div>
  )
}
