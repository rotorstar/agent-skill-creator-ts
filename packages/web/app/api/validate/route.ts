import { validateSkill } from '@skill-creator/core/validator'
import { NextResponse } from 'next/server'

export async function POST(request: Request): Promise<Response> {
  const body = await request.json() as { skillPath: string; strict?: boolean }

  if (!body.skillPath) {
    return NextResponse.json({ error: 'skillPath is required' }, { status: 400 })
  }

  const result = validateSkill(body.skillPath, body.strict ?? false)
  return NextResponse.json(result)
}
