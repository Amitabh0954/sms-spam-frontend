import { useState } from 'react'
import { Play, Download, Zap } from 'lucide-react'
import { api } from '../lib/api'
import ModelSelector from '../components/ModelSelector'

const PLACEHOLDER = `WINNER!! You've been selected for a cash prize. Call now!
Hey, are we still meeting for lunch tomorrow?
FREE entry in 2 a weekly comp to win FA Cup final tkts
Can you pick up milk on your way home?
Congratulations! You are awarded a prize. Reply WIN to claim`

export default function BatchPage() {
  const [text, setText] = useState('')
  const [model, setModel] = useState('bilstm')
  const [results, setResults] = useState([])
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState(null)

  const lines = text.split('\n').map(line => line.trim()).filter(Boolean)

  async function handleBatch() {
    if (!lines.length) return
    setLoading(true)
    setError(null)
    setResults([])
    setAnalysis(null)
    try {
      const res = await api.predictBatch(lines, model)
      setResults(res.results)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleAnalyze() {
    if (!results.length) return
    setAnalyzing(true)
    try {
      const res = await api.analyze(results, model)
      setAnalysis(res)
    } catch (e) {
      setAnalysis({ error: e.message })
    } finally {
      setAnalyzing(false)
    }
  }

  function exportCSV() {
    const header = 'text,label,probability,confidence,threshold'
    const rows = results.map(r => `"${r.text.replace(/"/g, '""')}",${r.label},${r.probability},${r.confidence},${r.threshold}`)
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'spam_results.csv'
    link.click()
  }

  const spamCount = results.filter(r => r.label === 'spam').length
  const hamCount = results.filter(r => r.label === 'ham').length

  return (
    <div className="space-y-8">
      <div>
        <p className="page-kicker mb-1 text-xs font-mono uppercase tracking-widest">Batch Analysis</p>
        <h1 className="page-title font-display text-3xl">Multi-Message Scan</h1>
        <p className="page-subtitle mt-1 text-sm">Paste multiple messages, one per line, to analyze in bulk.</p>
      </div>

      <div className="card card-surface space-y-4">
        <div>
          <label className="label">Messages (one per line)</label>
          <textarea
            className="textarea field-surface"
            rows={8}
            placeholder={PLACEHOLDER}
            value={text}
            onChange={e => setText(e.target.value)}
          />
          <p className="mt-1.5 text-xs font-mono text-muted">{lines.length} messages</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-44">
            <label className="label">Model</label>
            <ModelSelector value={model} onChange={setModel} />
          </div>
          <button onClick={handleBatch} disabled={loading || !lines.length} className="btn-primary mt-5 flex items-center gap-2">
            <Play size={14} />
            {loading ? 'Scanning...' : `Scan ${lines.length || ''} Messages`}
          </button>
        </div>
      </div>

      {error && <div className="card border-red-500/20 text-sm font-mono text-danger">{error}</div>}

      {results.length > 0 && (
        <div className="animate-slide-up space-y-4">
          <div className="card card-surface">
            <div className="mb-4 grid grid-cols-3 gap-4">
              <div className="subcard-surface rounded-lg border p-3 text-center">
                <div className="font-display text-2xl font-bold text-text">{results.length}</div>
                <div className="text-xs font-mono text-muted">Total</div>
              </div>
              <div className="subcard-surface glow-danger rounded-lg border border-red-500/20 p-3 text-center">
                <div className="font-display text-2xl font-bold text-danger">{spamCount}</div>
                <div className="text-xs font-mono text-muted">Spam</div>
              </div>
              <div className="subcard-surface glow-success rounded-lg border border-green-500/20 p-3 text-center">
                <div className="font-display text-2xl font-bold text-success">{hamCount}</div>
                <div className="text-xs font-mono text-muted">Ham</div>
              </div>
            </div>

            <div className="mb-3 prob-bar">
              <div
                className="prob-bar-fill"
                style={{ width: `${(spamCount / results.length) * 100}%`, background: 'linear-gradient(90deg, #f9c74f, #f94f4f)' }}
              />
            </div>

            <div className="flex justify-between">
              <button onClick={handleAnalyze} disabled={analyzing} className="btn-primary flex items-center gap-2 text-xs">
                <Zap size={13} />
                {analyzing ? 'AI Analyzing...' : 'AI Batch Analysis'}
              </button>
              <button onClick={exportCSV} className="btn-ghost flex items-center gap-2 text-xs">
                <Download size={13} /> Export CSV
              </button>
            </div>
          </div>

          <div className="card card-surface overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left text-xs font-mono uppercase tracking-wider text-muted">#</th>
                    <th className="px-4 py-3 text-left text-xs font-mono uppercase tracking-wider text-muted">Message</th>
                    <th className="px-4 py-3 text-left text-xs font-mono uppercase tracking-wider text-muted">Label</th>
                    <th className="px-4 py-3 text-left text-xs font-mono uppercase tracking-wider text-muted">Prob</th>
                    <th className="px-4 py-3 text-left text-xs font-mono uppercase tracking-wider text-muted">Conf</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result, index) => (
                    <tr key={index} className="border-b border-border transition-colors hover:bg-border/10">
                      <td className="px-4 py-3 text-xs font-mono text-muted">{index + 1}</td>
                      <td className="max-w-xs px-4 py-3">
                        <p className="truncate text-xs text-text-dim" title={result.text}>{result.text}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={result.label === 'spam' ? 'badge-spam' : 'badge-ham'}>{result.label}</span>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-text-dim">{Math.round(result.probability * 100)}%</td>
                      <td className="px-4 py-3 text-xs font-mono">
                        <span className={result.label === 'spam' ? 'text-danger' : 'text-success'}>
                          {Math.round(result.confidence * 100)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {analysis && !analysis.error && (
            <div className="card card-surface animate-slide-up space-y-4">
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-warn" />
                <span className="font-display font-semibold text-text">AI Batch Analysis</span>
                {analysis.threat_level && (
                  <span className="ml-auto rounded-full border border-red-500/20 bg-red-500/10 px-2 py-0.5 text-xs font-mono text-danger">
                    {analysis.threat_level}
                  </span>
                )}
              </div>

              {analysis.summary && <p className="text-sm leading-relaxed text-text-dim">{analysis.summary}</p>}

              {analysis.top_patterns?.length > 0 && (
                <div>
                  <span className="label">Top Patterns</span>
                  <ul className="space-y-1">
                    {analysis.top_patterns.map((pattern, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-text-dim">
                        <span className="mt-0.5 text-xs font-mono text-accent">-&gt;</span>{pattern}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.recommendation && (
                <div className="panel-surface rounded-lg border border-warn/20 p-3 text-xs text-warn/80">
                  {analysis.recommendation}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
