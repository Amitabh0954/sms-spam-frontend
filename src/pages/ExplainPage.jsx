import { useState } from 'react'
import { Brain, Shield, AlertOctagon } from 'lucide-react'
import { api } from '../lib/api'
import ModelSelector from '../components/ModelSelector'
import ExplainCard from '../components/ExplainCard'

const TABS = [
  { id: 'explain', label: 'Explain', icon: Brain },
  { id: 'evasion', label: 'Evasion Check', icon: Shield },
]

export default function ExplainPage() {
  const [tab, setTab] = useState('explain')
  const [text, setText] = useState('')
  const [model, setModel] = useState('bilstm')
  const [label, setLabel] = useState('spam')
  const [probability, setProbability] = useState(0.85)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit() {
    if (!text.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = tab === 'explain'
        ? await api.explain(text.trim(), label, parseFloat(probability), model)
        : await api.rewriteCheck(text.trim())
      setResult(res)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="page-kicker mb-1 text-xs font-mono uppercase tracking-widest">AI Intelligence</p>
        <h1 className="page-title font-display text-3xl">Explainability</h1>
        <p className="page-subtitle mt-2 text-sm">Powered by Groq · LLaMA 3.3 70B</p>
      </div>

      <div className="flex gap-2">
        {TABS.map(tabItem => (
          <button
            key={tabItem.id}
            onClick={() => {
              setTab(tabItem.id)
              setResult(null)
              setError(null)
            }}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm transition-all ${
              tab === tabItem.id ? 'soft-button-active' : 'soft-button'
            }`}
          >
            <tabItem.icon size={14} />
            {tabItem.label}
          </button>
        ))}
      </div>

      <div className="card card-surface space-y-4">
        <div>
          <label className="label">Message</label>
          <textarea
            className="textarea field-surface"
            rows={4}
            placeholder={
              tab === 'explain'
                ? 'Enter the message to explain...'
                : 'Enter a suspicious message to check for evasion tactics...'
            }
            value={text}
            onChange={e => setText(e.target.value)}
          />
        </div>

        {tab === 'explain' && (
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Model</label>
              <ModelSelector value={model} onChange={setModel} />
            </div>
            <div>
              <label className="label">Predicted Label</label>
              <select className="input field-surface" value={label} onChange={e => setLabel(e.target.value)}>
                <option value="spam">Spam</option>
                <option value="ham">Ham</option>
              </select>
            </div>
            <div>
              <label className="label">Probability (0-1)</label>
              <input
                type="number"
                min={0}
                max={1}
                step={0.01}
                className="input field-surface font-mono"
                value={probability}
                onChange={e => setProbability(e.target.value)}
              />
            </div>
          </div>
        )}

        {tab === 'evasion' && (
          <div className="panel-surface flex items-start gap-2 rounded-lg border p-3">
            <AlertOctagon size={14} className="mt-0.5 shrink-0 text-warn" />
            <p className="text-xs leading-relaxed text-warn/80">
              Evasion check detects obfuscation techniques spammers use to bypass filters: misspellings, unicode tricks, unusual spacing, and more.
            </p>
          </div>
        )}

        <button onClick={handleSubmit} disabled={loading || !text.trim()} className="btn-primary flex items-center gap-2">
          <Brain size={14} />
          {loading ? 'Analyzing with Groq...' : tab === 'explain' ? 'Explain Prediction' : 'Check for Evasion'}
        </button>
      </div>

      {error && <div className="card border-red-500/20 text-sm font-mono text-danger">{error}</div>}

      {result && tab === 'explain' && <ExplainCard data={result} />}

      {result && tab === 'evasion' && !result.error && (
        <div className="card card-surface animate-slide-up space-y-4">
          <div className="mb-2 flex items-center gap-3">
            <Shield size={16} className={result.evasion_risk === 'High' ? 'text-danger' : result.evasion_risk === 'Medium' ? 'text-warn' : 'text-success'} />
            <span className="explain-title text-xl">Evasion Analysis</span>
            <span className={`ml-auto rounded-full border px-2 py-0.5 text-xs font-mono ${
              result.evasion_risk === 'High'
                ? 'border-red-500/20 bg-red-500/10 text-danger'
                : result.evasion_risk === 'Medium'
                  ? 'border-warn/20 bg-warn/10 text-warn'
                  : 'border-green-500/20 bg-green-500/10 text-success'
            }`}>
              {result.evasion_risk} Risk
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="subcard-surface rounded-lg border p-3">
              <span className="label">Likely Spam</span>
              <div className={`text-lg font-bold ${result.is_likely_spam ? 'text-danger' : 'text-success'}`}>
                {result.is_likely_spam ? 'Yes' : 'No'}
              </div>
            </div>
            <div className="subcard-surface rounded-lg border p-3">
              <span className="label">Action</span>
              <div className="explain-strong text-sm font-mono">{result.recommended_action || 'N/A'}</div>
            </div>
          </div>

          {result.evasion_techniques?.length > 0 && (
            <div>
              <span className="label">Evasion Techniques</span>
              <div className="flex flex-wrap gap-2">
                {result.evasion_techniques.map((technique, index) => (
                  <span key={index} className="badge-spam">{technique}</span>
                ))}
              </div>
            </div>
          )}

          {result.red_flags?.length > 0 && (
            <div>
              <span className="label">Red Flags</span>
              <ul className="space-y-1">
                {result.red_flags.map((flag, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-text-dim">
                    <span className="mt-0.5 text-xs font-mono text-danger">!</span>{flag}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.reasoning && (
            <div className="subcard-surface rounded-lg border p-3">
              <span className="label">Reasoning</span>
              <p className="explain-body text-sm leading-relaxed">{result.reasoning}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
