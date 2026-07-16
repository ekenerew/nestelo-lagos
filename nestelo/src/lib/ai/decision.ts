import { anthropic, NESTELO_SYSTEM_PROMPT } from './client'
import type { Listing, DecisionMode, DecisionVerdict, DecisionScore, UserDecisionContext, NidMetric, Neighbourhood } from '@/types'
import { DEFAULT_NID_WEIGHTS } from '@/types'

interface DecisionInput {
  listing: Listing & { neighbourhood: Neighbourhood & { nidMetrics: NidMetric[] } }
  mode: DecisionMode
  userContext?: UserDecisionContext
  chatHistory?: { role: 'user' | 'assistant'; content: string }[]
  userMessage?: string
}

// ── Verdict ───────────────────────────────────────────────────────────────────

export async function getPropertyVerdict(input: DecisionInput): Promise<DecisionVerdict> {
  const { listing, userContext } = input
  const n = listing.neighbourhood
  const metrics = n.nidMetrics.map(m =>
    `- ${m.metricType}: ${m.score}/10 | ${JSON.stringify(m.rawData).slice(0, 120)}`
  ).join('\n')

  const prompt = `Analyse this Lagos property and give a Nestelo verdict. Respond ONLY with valid JSON.

## Property
- Title: ${listing.title}
- Type: ${listing.propertyType} | ${listing.bedrooms} bed / ${listing.bathrooms} bath
- Price: ₦${Number(listing.priceNaira).toLocaleString()} ${listing.pricePeriod}
- Address: ${listing.address}, ${n.name}
- Amenities: ${listing.amenities.join(', ') || 'None listed'}
- Nestelo Score: ${listing.nesteloScore ?? 'Not yet scored'}/100

## Neighbourhood: ${n.name} (${n.zone})
- Composite NID Score: ${n.compositeScore}/10
- Electricity: ${n.electricityZone} (Feeder: ${n.electricityFeederId ?? 'Unknown'})
${metrics}

## User Context
${userContext ? `Budget: ₦${Number(userContext.budget).toLocaleString()}/year | Family: ${userContext.familySize ?? 'N/A'} | Has car: ${userContext.hasCar ?? 'N/A'} | WFH: ${userContext.workFromHome ?? 'N/A'}` : 'No personal context — give general advice.'}

Respond ONLY with this JSON (no preamble, no backticks):
{
  "verdict": "WORTH_IT" | "NEGOTIATE" | "SKIP",
  "summary": "2–3 sentence plain-English verdict",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "concerns": ["concern 1", "concern 2"],
  "negotiationTips": ["tip 1", "tip 2"],
  "fairPriceRange": { "min": 0, "max": 0 }
}`

  const res = await anthropic.messages.create({
    model: 'claude-sonnet-4-6', max_tokens: 1000,
    system: NESTELO_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })
  const text = res.content[0].type === 'text' ? res.content[0].text : ''
  return JSON.parse(text.replace(/```json|```/g, '').trim()) as DecisionVerdict
}

// ── Score ─────────────────────────────────────────────────────────────────────

export async function getPropertyScore(input: DecisionInput): Promise<DecisionScore> {
  const { listing, userContext } = input
  const n = listing.neighbourhood
  const weights = DEFAULT_NID_WEIGHTS

  const prompt = `Score this Lagos property 0–100 using the Nestelo Decision Score. Respond ONLY with valid JSON.

## Property
- ${listing.bedrooms} bed ${listing.propertyType} in ${n.name}
- Price: ₦${Number(listing.priceNaira).toLocaleString()} ${listing.pricePeriod}
- Amenities: ${listing.amenities.join(', ') || 'None'}

## NID Metrics
${n.nidMetrics.map(m => `- ${m.metricType}: ${m.score}/10 (weight: ${((weights[m.metricType as keyof typeof weights] ?? 0) * 100).toFixed(0)}%)`).join('\n')}

Respond ONLY with this JSON:
{
  "total": 0,
  "breakdown": [
    { "metric": "Electricity", "score": 0, "weight": 25, "explanation": "..." },
    { "metric": "Security", "score": 0, "weight": 20, "explanation": "..." },
    { "metric": "Flood Risk", "score": 0, "weight": 15, "explanation": "..." },
    { "metric": "Road Access", "score": 0, "weight": 15, "explanation": "..." },
    { "metric": "Amenities", "score": 0, "weight": 10, "explanation": "..." },
    { "metric": "Water Supply", "score": 0, "weight": 7, "explanation": "..." },
    { "metric": "Cleanliness", "score": 0, "weight": 5, "explanation": "..." },
    { "metric": "Internet", "score": 0, "weight": 3, "explanation": "..." },
    { "metric": "Price Value", "score": 0, "weight": 0, "explanation": "..." }
  ],
  "recommendation": "2-sentence summary"
}`

  const res = await anthropic.messages.create({
    model: 'claude-sonnet-4-6', max_tokens: 1200,
    system: NESTELO_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })
  const text = res.content[0].type === 'text' ? res.content[0].text : ''
  return JSON.parse(text.replace(/```json|```/g, '').trim()) as DecisionScore
}

// ── Chat ──────────────────────────────────────────────────────────────────────

export async function chatAboutProperty(input: DecisionInput): Promise<string> {
  const { listing, chatHistory = [], userMessage } = input
  const n = listing.neighbourhood
  const context = `I'm asking about this property on Nestelo:
- ${listing.bedrooms} bed ${listing.propertyType} at ${listing.address}, ${n.name}
- Price: ₦${Number(listing.priceNaira).toLocaleString()} ${listing.pricePeriod}
- Electricity: ${n.electricityZone} | NID Score: ${n.compositeScore}/10
- Amenities: ${listing.amenities.join(', ') || 'None'}`

  const messages: { role: 'user' | 'assistant'; content: string }[] = [
    { role: 'user', content: context },
    { role: 'assistant', content: 'Got it. I have the full Nestelo data on this property. What would you like to know?' },
    ...chatHistory,
    { role: 'user', content: userMessage ?? '' },
  ]

  const res = await anthropic.messages.create({
    model: 'claude-sonnet-4-6', max_tokens: 600,
    system: NESTELO_SYSTEM_PROMPT,
    messages,
  })
  return res.content[0].type === 'text' ? res.content[0].text : ''
}

// ── NLP Search ────────────────────────────────────────────────────────────────

export async function parseSearchQuery(query: string) {
  const prompt = `Parse this Lagos property search for Nestelo and extract structured filters.

Query: "${query}"

Neighbourhoods: Lekki Phase 1, Victoria Island, Ikoyi, Ajah, Yaba, Ikeja GRA, Surulere, Maryland, Gbagada, Ojodu/Berger
Zones: ISLAND, MAINLAND

Respond ONLY with JSON:
{
  "interpretation": "Plain English explanation of what user wants",
  "filters": {
    "neighbourhoods": [],
    "bedrooms": null,
    "maxPrice": null,
    "listingType": null,
    "amenities": [],
    "zone": null,
    "mustHaveGenerator": false,
    "avoidFlood": false,
    "minElectricity": null
  }
}`

  const res = await anthropic.messages.create({
    model: 'claude-sonnet-4-6', max_tokens: 500,
    system: NESTELO_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })
  const text = res.content[0].type === 'text' ? res.content[0].text : '{}'
  return JSON.parse(text.replace(/```json|```/g, '').trim())
}

// ── Listing Description Generator ────────────────────────────────────────────

export async function generateListingDescription(specs: {
  propertyType: string
  bedrooms: number
  bathrooms: number
  neighbourhood: string
  amenities: string[]
  priceNaira: number
  pricePeriod: string
  additionalNotes?: string
}): Promise<string> {
  const prompt = `Write a compelling, honest property listing description for Nestelo Lagos. Max 150 words. No hype.

Property:
- Type: ${specs.propertyType} | ${specs.bedrooms} bed / ${specs.bathrooms} bath
- Neighbourhood: ${specs.neighbourhood}
- Amenities: ${specs.amenities.join(', ')}
- Price: ₦${Number(specs.priceNaira).toLocaleString()} ${specs.pricePeriod}
- Agent notes: ${specs.additionalNotes ?? 'None'}

Write ONLY the description text, no title, no JSON.`

  const res = await anthropic.messages.create({
    model: 'claude-sonnet-4-6', max_tokens: 300,
    system: NESTELO_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })
  return res.content[0].type === 'text' ? res.content[0].text.trim() : ''
}

// ── NID Narrative ─────────────────────────────────────────────────────────────

export async function generateNidNarrative(
  name: string, metrics: NidMetric[], compositeScore: number
): Promise<string> {
  const lines = metrics.map(m => `${m.metricType}: ${m.score}/10`).join('\n')
  const prompt = `Write a 3-paragraph Nestelo neighbourhood summary for ${name}, Lagos.
Be honest about weaknesses. Paragraph 1: overview & score. Paragraph 2: strengths. Paragraph 3: concerns & who it suits.

NID Data:\n${lines}\nComposite: ${compositeScore}/10

Write ONLY the narrative, no headers, no JSON.`

  const res = await anthropic.messages.create({
    model: 'claude-sonnet-4-6', max_tokens: 500,
    system: NESTELO_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })
  return res.content[0].type === 'text' ? res.content[0].text.trim() : ''
}
