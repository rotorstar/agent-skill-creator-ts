import { scanSkill, generateAiBom } from '@skill-creator/core/security'
import { NextResponse } from 'next/server'

export async function POST(request: Request): Promise<Response> {
  const body = await request.json() as { skillPath: string; includeBom?: boolean }

  if (!body.skillPath) {
    return NextResponse.json({ error: 'skillPath is required' }, { status: 400 })
  }

  const report = await scanSkill(body.skillPath)
  const response: Record<string, unknown> = { report }

  if (body.includeBom) {
    response['aiBom'] = generateAiBom(body.skillPath, report)
  }

  return NextResponse.json(response)
}
