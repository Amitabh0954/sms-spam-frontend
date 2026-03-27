import { useEffect, useState } from 'react'
import { TrendingUp } from 'lucide-react'
import { api } from '../lib/api'

const MODEL_LABELS = {
  mnb_tfidf: 'MNB · TF-IDF',
  mnb_count: 'MNB · Count',
  simplernn: 'Simple RNN',
  lstm: 'LSTM',
  gru: 'GRU',
  bilstm: 'BiLSTM',
}

const METRIC_COLORS = {
  accuracy: '#4f9cf9',
  f1: '#4ff994',
  precision: '#f9c74f',
  recall: '#f94f4f',
  roc_auc: '#c084fc',
}

function MetricBar({ value, color }) {
  const pct = Math.round((value || 0) * 100)
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 prob-bar">
        <div className="prob-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="w-10 text-right text-xs font-mono font-semibold" style={{ color }}>{pct}%</span>
    </div>
  )
}

export default function ModelsPage() {
  const [models, setModels] = useState([])
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState('f1')

  useEffect(() => {
    api.models().then(setModels).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const available = models.filter(model => model.available)
  const unavailable = models.filter(model => !model.available)
  const sorted = [...available].sort((a, b) => (b.metrics?.[sort] || 0) - (a.metrics?.[sort] || 0))
  const best = sorted[0]

  return (
    <div className="space-y-8">
      <div>
        <p className="page-kicker mb-1 text-xs font-mono uppercase tracking-widest">Model Registry</p>
        <h1 className="page-title font-display text-3xl">Compare Models</h1>
        <p className="page-subtitle mt-1 text-sm">Performance metrics across all loaded models.</p>
      </div>

      {loading ? (
        <div className="card py-12 text-center text-sm font-mono text-text-dim">Loading models...</div>
      ) : (
        <>
          <div className="card panel-surface flex flex-wrap items-center gap-2 py-4">
            <span className="mr-1 text-xs font-mono text-text-dim">Sort by:</span>
            {['accuracy', 'f1', 'precision', 'recall', 'roc_auc'].map(metric => (
              <button
                key={metric}
                onClick={() => setSort(metric)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-mono transition-colors ${
                  sort === metric ? 'soft-button-active' : 'soft-button'
                }`}
              >
                {metric}
              </button>
            ))}
          </div>

          {best && (
            <div className="card card-surface glow-accent border-accent/30">
              <div className="mb-1 flex items-center gap-2">
                <TrendingUp size={14} className="text-accent" />
                <span className="text-xs font-mono uppercase tracking-widest text-accent">Best by {sort}</span>
              </div>
              <div className="model-title text-2xl">{MODEL_LABELS[best.name] || best.name}</div>
              <div className="model-meta mt-1 text-sm font-mono">
                {sort}: {Math.round((best.metrics?.[sort] || 0) * 100)}% · threshold: {best.threshold ? Math.round(best.threshold * 100) + '%' : 'N/A'}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {sorted.map((model, index) => (
              <div
                key={model.name}
                className={`card card-surface overflow-hidden transition-all ${
                  index === 0 ? 'border-accent/30 shadow-[0_20px_55px_rgba(37,99,235,0.12)]' : 'hover:border-accent/20'
                }`}
              >
                <div className="model-card-head flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border text-lg font-mono font-bold ${
                        model.type === 'sklearn'
                          ? 'border-warn/20 bg-warn/10 text-warn'
                          : 'border-accent/20 bg-accent/10 text-accent'
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div>
                      <div className="model-title text-xl leading-none">{MODEL_LABELS[model.name] || model.name}</div>
                      <div className="model-meta mt-2 text-xs font-mono uppercase tracking-wider">
                        {model.type} · threshold {model.threshold ? Math.round(model.threshold * 100) + '%' : 'N/A'}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-display text-2xl font-bold text-accent">{Math.round((model.metrics?.f1 || 0) * 100)}%</div>
                    <div className="model-meta text-xs font-mono">F1 Score</div>
                  </div>
                </div>

                {model.metrics && (
                  <div className="space-y-4">
                    {['accuracy', 'f1', 'precision', 'recall', 'roc_auc'].map(metric => (
                      <div key={metric}>
                        <div className="mb-2 flex justify-between">
                          <span className="text-xs font-mono uppercase tracking-wider text-text-dim">{metric}</span>
                        </div>
                        <MetricBar value={model.metrics[metric]} color={METRIC_COLORS[metric]} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {unavailable.length > 0 && (
            <div className="card panel-surface border-dashed">
              <p className="mb-2 text-xs font-mono uppercase tracking-widest text-text-dim">Not Loaded</p>
              <div className="flex flex-wrap gap-2">
                {unavailable.map(model => (
                  <span key={model.name} className="subcard-surface rounded-lg border px-3 py-1.5 text-xs font-mono text-text-dim">
                    {MODEL_LABELS[model.name] || model.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
