import { NextRequest, NextResponse } from 'next/server'
import { parseSearchQuery } from '@/lib/ai/decision'

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json()
    if (!query?.trim()) return NextResponse.json({ error: 'No query' }, { status: 400 })
    return NextResponse.json(await parseSearchQuery(query))
  } catch (err) {
    console.error('[Nestelo AI Search]', err)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}
