import { WizardForm } from '../../../components/skill-wizard/wizard-form'

export default function NewSkillPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Create Skill</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Generate a new agent skill using the 8-phase pipeline.
        </p>
      </div>
      <WizardForm />
    </div>
  )
}
