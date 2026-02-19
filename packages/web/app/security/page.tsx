export default function SecurityPage() {
  const asiItems = [
    { id: 'ASI01', name: 'Prompt Injection / Goal Hijacking', layers: 'Static + LLM' },
    { id: 'ASI02', name: 'Tool Misuse', layers: 'Static + Behavioral' },
    { id: 'ASI03', name: 'Identity & Privilege Abuse', layers: 'Static' },
    { id: 'ASI04', name: 'Supply Chain Risks', layers: 'Static' },
    { id: 'ASI05', name: 'Unexpected Code Execution', layers: 'Static + Behavioral' },
    { id: 'ASI06', name: 'Memory Poisoning', layers: 'Static + Behavioral' },
    { id: 'ASI07', name: 'Insecure Inter-Agent Communication', layers: 'Behavioral' },
    { id: 'ASI08', name: 'Cascading Failures', layers: 'Behavioral' },
    { id: 'ASI09', name: 'Human-Agent Trust Exploitation', layers: 'LLM' },
    { id: 'ASI10', name: 'Rogue Agents', layers: 'Behavioral + LLM' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Security Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-600">
          OWASP Top 10 for Agentic Applications (ASI01-10) coverage.
        </p>
      </div>

      {/* 3-Layer Scanner */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { name: 'Layer 1: Static Analysis', desc: 'AST + Regex pattern matching', coverage: 'ASI01-06' },
          { name: 'Layer 2: Behavioral Analysis', desc: 'Dataflow tracing + permissions', coverage: 'ASI02, 05, 07-08, 10' },
          { name: 'Layer 3: LLM Inspection', desc: 'Claude-based deception detection', coverage: 'ASI01, 09-10' },
        ].map((layer) => (
          <div key={layer.name} className="rounded-lg border border-zinc-200 p-4">
            <h3 className="font-medium text-sm">{layer.name}</h3>
            <p className="mt-1 text-xs text-zinc-500">{layer.desc}</p>
            <p className="mt-2 text-xs text-zinc-400">Covers: {layer.coverage}</p>
          </div>
        ))}
      </div>

      {/* OWASP ASI Grid */}
      <div className="rounded-lg border border-zinc-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-left bg-zinc-50">
              <th className="px-4 py-3 font-medium text-zinc-600">ID</th>
              <th className="px-4 py-3 font-medium text-zinc-600">Threat</th>
              <th className="px-4 py-3 font-medium text-zinc-600">Detection Layers</th>
            </tr>
          </thead>
          <tbody>
            {asiItems.map((item) => (
              <tr key={item.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                <td className="px-4 py-3 font-mono text-xs text-blue-600">{item.id}</td>
                <td className="px-4 py-3">{item.name}</td>
                <td className="px-4 py-3 text-zinc-500">{item.layers}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* How to scan */}
      <div className="rounded-lg border border-zinc-200 p-6">
        <h2 className="font-semibold">Run a Security Scan</h2>
        <p className="mt-2 text-sm text-zinc-600">
          Use the CLI or create a skill through the wizard for automatic scanning.
        </p>
        <pre className="mt-4 rounded bg-zinc-50 p-4 text-xs text-zinc-700 overflow-x-auto border border-zinc-200">
          {`# CLI
skill-creator scan ./my-skill

# JSON output with AI-BOM
skill-creator scan ./my-skill --json --with-bom

# Full pipeline (includes scan)
skill-creator generate my-skill -d "description"`}
        </pre>
      </div>
    </div>
  )
}
