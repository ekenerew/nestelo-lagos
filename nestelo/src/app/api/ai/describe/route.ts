import { NextRequest, NextResponse } from 'next/server'
import { generateListingDescription } from '@/lib/ai/decision'

export async function POST(req: NextRequest) {
  try {
    const specs = await req.json()
    const description = await generateListingDescription(specs)
    return NextResponse.json({ description })
  } catch (err) {
    console.error('[Nestelo AI Describe]', err)
    return NextResponse.json({ error: 'Failed to generate description' }, { status: 500 })
  }
}
