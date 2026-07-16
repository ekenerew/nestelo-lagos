import { NextRequest, NextResponse } from 'next/server'
import { getPropertyVerdict, getPropertyScore, chatAboutProperty } from '@/lib/ai/decision'
import type { DecisionMode } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { mode, listing, userContext, chatHistory, userMessage } = body
    if (!listing || !mode) return NextResponse.json({ error: 'Missing listing or mode' }, { status: 400 })

    const input = { mode: mode as DecisionMode, listing, userContext, chatHistory, userMessage }

    switch (mode as DecisionMode) {
      case 'VERDICT': return NextResponse.json(await getPropertyVerdict(input))
      case 'SCORE':   return NextResponse.json(await getPropertyScore(input))
      case 'CHAT': {
        if (!userMessage) return NextResponse.json({ error: 'No message' }, { status: 400 })
        return NextResponse.json({ message: await chatAboutProperty(input) })
      }
      default: return NextResponse.json({ error: 'Invalid mode' }, { status: 400 })
    }
  } catch (err) {
    console.error('[Nestelo AI Decision]', err)
    return NextResponse.json({ error: 'AI service error' }, { status: 500 })
  }
}
