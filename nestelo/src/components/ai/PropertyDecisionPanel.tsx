'use client'
import { useState, useRef, useEffect } from 'react'
import { Brain, Star, MessageCircle, TrendingUp, AlertTriangle, CheckCircle, XCircle, MinusCircle, Send, Loader2, ChevronRight } from 'lucide-react'
import { cn, formatNairaFull } from '@/lib/utils'
import type { Listing, DecisionMode, DecisionVerdict, DecisionScore } from '@/types'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

const VERDICT_CONFIG = {
  WORTH_IT:  { icon: CheckCircle,  color: 'text-green-600',  bg: 'bg-green-50 border-green-200',  label: 'Worth It',  desc: 'This property meets your needs at a fair price.' },
  NEGOTIATE: { icon: MinusCircle,  color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200', label: 'Negotiate', desc: 'Good potential — push back on price or terms.' },
  SKIP:      { icon: XCircle,      color: 'text-red-600',    bg: 'bg-red-50 border-red-200',      label: 'Skip',      desc: 'The issues outweigh the value at this price.' },
}

const QUICK_QUESTIONS = [
  'Is this price fair for the area?',
  'What are the real electricity risks here?',
  'What should I negotiate on?',
  'Is this safe for a family with children?',
  'What hidden costs should I budget for?',
  'How does flood risk affect this property?',
]

function VerdictDisplay({ result }: { result: DecisionVerdict }) {
  const cfg = VERDICT_CONFIG[result.verdict]
  const Icon = cfg.icon
  return (
    <div>
      <div className={cn('flex items-center gap-3 p-4 rounded-2xl border mb-5', cfg.bg)}>
        <Icon className={cn('w-8 h-8 flex-shrink-0', cfg.color)} />
        <div>
          <div className={cn('text-lg font-bold', cfg.color)}>{cfg.label}</div>
          <p className="text-sm text-gray-600">{result.summary}</p>
        </div>
      </div>
      {result.strengths.length > 0 && (
        <div className="mb-4">
          <div className="text-xs font-semibold text-green-700 mb-2 flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5" /> Strengths</div>
          {result.strengths.map((s, i) => <div key={i} className="flex items-start gap-2 text-sm text-gray-700 mb-1.5"><div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />{s}</div>)}
        </div>
      )}
      {result.concerns.length > 0 && (
        <div className="mb-4">
          <div className="text-xs font-semibold text-red-600 mb-2 flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Concerns</div>
          {result.concerns.map((c, i) => <div key={i} className="flex items-start gap-2 text-sm text-gray-700 mb-1.5"><div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 flex-shrink-0" />{c}</div>)}
        </div>
      )}
      {result.negotiationTips && result.negotiationTips.length > 0 && (
        <div className="mb-4">
          <div className="text-xs font-semibold text-brand mb-2 flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5" /> Negotiation Tips</div>
          {result.negotiationTips.map((t, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-gray-700 bg-brand/5 rounded-lg p-2.5 mb-2">
              <ChevronRight className="w-3.5 h-3.5 text-brand mt-0.5 flex-shrink-0" />{t}
            </div>
          ))}
        </div>
      )}
      {result.fairPriceRange && (
        <div className="p-3 bg-brand/5 rounded-xl border border-brand/10">
          <div className="text-xs font-semibold text-brand mb-1">Fair Price Range (AI estimate)</div>
          <div className="text-sm font-bold text-brand">{formatNairaFull(result.fairPriceRange.min)} – {formatNairaFull(result.fairPriceRange.max)}/year</div>
          <p className="text-xs text-gray-500 mt-1">Based on NID data and comparable listings for this neighbourhood</p>
        </div>
      )}
    </div>
  )
}

function ScoreBreakdown({ result }: { result: DecisionScore }) {
  const color = result.total >= 75 ? '#16a34a' : result.total >= 55 ? '#d97706' : '#dc2626'
  const circ = 175.9
  return (
    <div>
      <div className={cn('flex items-center gap-4 p-4 rounded-2xl border mb-5', result.total >= 75 ? 'bg-green-50 border-green-200' : result.total >= 55 ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200')}>
        <div className="relative w-16 h-16 flex-shrink-0">
          <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90">
            <circle cx="32" cy="32" r="28" fill="none" stroke="#E5E7EB" strokeWidth="6" />
            <circle cx="32" cy="32" r="28" fill="none" stroke={color} strokeWidth="6" strokeDasharray={`${(result.total / 100) * circ} ${circ}`} strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center"><span className="text-lg font-black" style={{ color }}>{result.total}</span></div>
        </div>
        <div>
          <div className="text-xs text-gray-500 font-medium mb-1">Nestelo Decision Score</div>
          <div className="text-base font-bold text-brand mb-1">{result.total >= 75 ? 'Strong Pick' : result.total >= 55 ? 'Moderate Value' : 'Weak Value'}</div>
          <p className="text-xs text-gray-600 leading-relaxed">{result.recommendation}</p>
        </div>
      </div>
      <div className="space-y-3">
        {result.breakdown.map(item => {
          const bc = item.score >= 7.5 ? '#16a34a' : item.score >= 5.5 ? '#d97706' : '#dc2626'
          return (
            <div key={item.metric}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-brand">{item.metric}</span>
                  {item.weight > 0 && <span className="text-[10px] text-gray-400">{item.weight}%</span>}
                </div>
                <span className="text-xs font-bold" style={{ color: bc }}>{item.score}/10</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5 mb-1"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${item.score * 10}%`, backgroundColor: bc }} /></div>
              <p className="text-[11px] text-gray-500">{item.explanation}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ChatInterface({ listing, chatHistory, onSend, loading }: { listing: Listing; chatHistory: ChatMessage[]; onSend: (m: string) => void; loading: boolean }) {
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [chatHistory, loading])
  const send = () => { if (!input.trim() || loading) return; onSend(input.trim()); setInput('') }
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-3 mb-3 min-h-[200px] max-h-[320px] pr-1">
        {chatHistory.length === 0 ? (
          <div>
            <div className="text-center py-4"><Brain className="w-8 h-8 text-brand/30 mx-auto mb-2" /><p className="text-xs text-gray-400">Ask anything about this property</p></div>
            <div className="grid grid-cols-1 gap-2 mt-2">
              {QUICK_QUESTIONS.slice(0, 4).map(q => (
                <button key={q} onClick={() => onSend(q)} className="text-left text-xs text-brand bg-brand/5 hover:bg-brand/10 rounded-lg px-3 py-2 transition-colors border border-brand/10">{q}</button>
              ))}
            </div>
          </div>
        ) : chatHistory.map((msg, i) => (
          <div key={i} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
            <div className={cn('rounded-2xl px-3 py-2 text-sm leading-relaxed max-w-[85%]', msg.role === 'user' ? 'bg-brand text-white rounded-tr-sm' : 'bg-gray-100 text-brand rounded-tl-sm')}>{msg.content}</div>
          </div>
        ))}
        {loading && <div className="flex justify-start"><div className="bg-gray-100 rounded-2xl rounded-tl-sm px-3 py-2.5"><div className="flex gap-1">{[0,150,300].map(d => <div key={d} className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />)}</div></div></div>}
        <div ref={bottomRef} />
      </div>
      <div className="flex items-center gap-2 border border-gray-200 rounded-xl p-2 bg-gray-50">
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about electricity, price, flood risk…"
          className="flex-1 text-sm bg-transparent outline-none text-brand placeholder:text-gray-400" disabled={loading} />
        <button onClick={send} disabled={!input.trim() || loading} className="w-8 h-8 flex items-center justify-center bg-brand text-white rounded-lg disabled:opacity-40 hover:bg-accent transition-colors">
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

export default function PropertyDecisionPanel({ listing, className }: { listing: Listing; className?: string }) {
  const [activeMode, setActiveMode] = useState<DecisionMode>('VERDICT')
  const [loading, setLoading] = useState(false)
  const [verdictResult, setVerdictResult] = useState<DecisionVerdict | null>(null)
  const [scoreResult, setScoreResult] = useState<DecisionScore | null>(null)
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([])

  const MODES = [
    { id: 'VERDICT' as DecisionMode, label: 'Verdict', icon: CheckCircle },
    { id: 'SCORE' as DecisionMode, label: 'Score', icon: Star },
    { id: 'CHAT' as DecisionMode, label: 'Ask AI', icon: MessageCircle },
  ]

  async function runAnalysis(mode: DecisionMode) {
    setActiveMode(mode)
    if (mode === 'CHAT') return
    if (mode === 'VERDICT' && verdictResult) return
    if (mode === 'SCORE' && scoreResult) return
    setLoading(true)
    try {
      const res = await fetch('/api/ai/decision', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode, listing }) })
      const data = await res.json()
      if (mode === 'VERDICT') setVerdictResult(data)
      if (mode === 'SCORE') setScoreResult(data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  async function sendChat(message: string) {
    setChatHistory(prev => [...prev, { role: 'user', content: message }])
    setLoading(true)
    try {
      const res = await fetch('/api/ai/decision', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'CHAT', listing, chatHistory, userMessage: message }) })
      const data = await res.json()
      setChatHistory(prev => [...prev, { role: 'assistant', content: data.message }])
    } catch { setChatHistory(prev => [...prev, { role: 'assistant', content: 'Sorry, I had trouble responding. Please try again.' }]) }
    finally { setLoading(false) }
  }

  return (
    <div className={cn('bg-white rounded-2xl border border-gray-100 overflow-hidden', className)}>
      <div className="bg-brand p-4">
        <div className="flex items-center gap-2 mb-1"><Brain className="w-5 h-5 text-accent" /><span className="text-white font-bold text-sm">Nestelo AI Decision Engine</span></div>
        <p className="text-white/60 text-xs">Analyse this property with Lagos-specific intelligence</p>
      </div>
      <div className="flex border-b border-gray-100">
        {MODES.map(m => (
          <button key={m.id} onClick={() => runAnalysis(m.id)}
            className={cn('flex-1 flex flex-col items-center gap-0.5 py-3 px-2 text-xs font-medium transition-colors border-b-2', activeMode === m.id ? 'border-accent text-accent bg-accent/5' : 'border-transparent text-gray-500 hover:text-brand hover:bg-gray-50')}>
            <m.icon className="w-4 h-4" /><span>{m.label}</span>
          </button>
        ))}
      </div>
      <div className="p-4">
        {activeMode === 'VERDICT' && (
          loading ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3"><Loader2 className="w-7 h-7 text-brand animate-spin" /><p className="text-sm text-gray-500">Analysing with Nestelo AI…</p></div>
          ) : !verdictResult ? (
            <div className="text-center py-8"><CheckCircle className="w-10 h-10 text-brand/20 mx-auto mb-3" /><p className="text-sm text-gray-600 mb-4">Get a data-backed verdict on this property</p><button onClick={() => runAnalysis('VERDICT')} className="bg-brand text-white font-semibold px-6 py-2.5 rounded-xl text-sm hover:bg-accent transition-colors">Get Verdict</button></div>
          ) : <VerdictDisplay result={verdictResult} />
        )}
        {activeMode === 'SCORE' && (
          loading ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3"><Loader2 className="w-7 h-7 text-brand animate-spin" /><p className="text-sm text-gray-500">Computing Nestelo Score…</p></div>
          ) : !scoreResult ? (
            <div className="text-center py-8"><Star className="w-10 h-10 text-brand/20 mx-auto mb-3" /><p className="text-sm text-gray-600 mb-4">Get a 0–100 score with metric-by-metric breakdown</p><button onClick={() => runAnalysis('SCORE')} className="bg-brand text-white font-semibold px-6 py-2.5 rounded-xl text-sm hover:bg-accent transition-colors">Score This Property</button></div>
          ) : <ScoreBreakdown result={scoreResult} />
        )}
        {activeMode === 'CHAT' && <ChatInterface listing={listing} chatHistory={chatHistory} onSend={sendChat} loading={loading} />}
      </div>
      <div className="px-4 pb-3"><p className="text-[10px] text-gray-400 text-center">AI analysis is advisory. Always inspect the property before committing.</p></div>
    </div>
  )
}
