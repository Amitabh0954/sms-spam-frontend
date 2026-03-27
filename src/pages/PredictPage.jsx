import { useState } from 'react'
import { Send, RotateCcw } from 'lucide-react'
import { api } from '../lib/api'
import ModelSelector from '../components/ModelSelector'
import PredictResult from '../components/PredictResult'
import ExplainCard from '../components/ExplainCard'

const SAMPLES = [
  "WINNER!! You've been selected for a cash prize. Call 08061701461 now!",
  'Hey, are we still meeting for lunch tomorrow at 1pm?',
  'FREE entry in 2 a weekly comp to win FA Cup final tkts. Text FA to 87121',
  'Can you pick up milk on your way home? Thanks!',
]

export default function PredictPage() {
  const [text, setText] = useState('')
  const [model, setModel] = useState('bilstm')
  const [result, setResult] = useState(null)
  const [explain, setExplain] = useState(null)
  const [loading, setLoading] = useState(false)
  const [explaining, setExplaining] = useState(false)
  const [error, setError] = useState(null)

  async function handlePredict() {
    if (!text.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    setExplain(null)
    try {
      const res = await api.predict(text.trim(), model)
      setResult(res)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleExplain() {
    if (!result) return
    setExplaining(true)
    try {
      const res = await api.explain(result.text, result.label, result.probability, result.model)
      setExplain(res)
    } catch (e) {
      setExplain({ error: e.message })
    } finally {
      setExplaining(false)
    }
  }

  function handleReset() {
    setText('')
    setResult(null)
    setExplain(null)
    setError(null)
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="page-kicker mb-1 text-xs font-mono uppercase tracking-widest">Single Message</p>
        <h1 className="page-title font-display text-3xl">Spam Detector</h1>
        <p className="page-subtitle mt-1 text-sm">Analyze any SMS message for spam signals using ML models.</p>
      </div>

      <div className="card card-surface space-y-4">
        <div>
          <label className="label">Message</label>
          <textarea
            className="textarea field-surface"
            rows={4}
            placeholder="Paste an SMS message here..."
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && e.ctrlKey && handlePredict()}
          />
          <p className="mt-1.5 text-xs font-mono text-muted">{text.length} chars · Ctrl+Enter to submit</p>
        </div>

        <div>
          <label className="label">Try a sample</label>
          <div className="flex flex-wrap gap-2">
            {SAMPLES.map((sample, index) => (
              <button
                key={index}
                onClick={() => setText(sample)}
                className="soft-button max-w-xs truncate rounded-lg border px-3 py-1.5 text-left text-xs font-mono"
              >
                {sample.slice(0, 40)}...
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <div className="w-44">
            <label className="label">Model</label>
            <ModelSelector value={model} onChange={setModel} />
          </div>
          <div className="mt-5 flex gap-2">
            <button onClick={handlePredict} disabled={loading || !text.trim()} className="btn-primary flex items-center gap-2">
              <Send size={14} />
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
            {result && (
              <button onClick={handleReset} className="btn-ghost flex items-center gap-2">
                <RotateCcw size={14} /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {error && <div className="card border-red-500/20 text-sm font-mono text-danger">{error}</div>}

      {result && <PredictResult result={result} onExplain={handleExplain} explaining={explaining} />}
      {explain && <ExplainCard data={explain} />}
    </div>
  )
}
