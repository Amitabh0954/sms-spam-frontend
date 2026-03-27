import { Lightbulb, Tag, ShieldAlert, Info } from 'lucide-react'

export default function ExplainCard({ data }) {
  if (!data) return null
  if (data.error) return <div className="card border-red-500/20 text-sm font-mono text-danger">{data.error}</div>

  return (
    <div className="card card-surface animate-slide-up space-y-4">
      <div className="mb-2 flex items-center gap-2">
        <Lightbulb size={16} className="text-warn" />
        <span className="explain-title text-2xl">AI Explanation</span>
        {data.confidence_level && <span className="ml-auto text-xs font-mono explain-body">{data.confidence_level}</span>}
      </div>

      {data.verdict && (
        <div className="subcard-surface rounded-lg border p-3">
          <span className="label">Verdict</span>
          <p className="explain-strong text-lg capitalize">{data.verdict}</p>
        </div>
      )}

      {data.reasoning && (
        <div className="subcard-surface rounded-lg border p-3">
          <span className="label">Reasoning</span>
          <p className="explain-body text-base leading-relaxed">{data.reasoning}</p>
        </div>
      )}

      {data.key_signals?.length > 0 && (
        <div>
          <span className="label flex items-center gap-1.5"><Tag size={11} />Key Signals</span>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {data.key_signals.map((signal, index) => (
              <span key={index} className="rounded-full border border-accent/20 bg-accent/10 px-2.5 py-1 text-xs font-mono text-accent">
                {signal}
              </span>
            ))}
          </div>
        </div>
      )}

      {data.spam_category && data.spam_category !== 'None' && (
        <div className="subcard-surface flex items-start gap-2 rounded-lg border p-3">
          <ShieldAlert size={14} className="mt-0.5 shrink-0 text-danger" />
          <div>
            <span className="label">Category</span>
            <p className="text-sm font-mono text-danger">{data.spam_category}</p>
          </div>
        </div>
      )}

      {data.tip && (
        <div className="panel-surface flex items-start gap-2 rounded-lg border border-warn/20 p-3">
          <Info size={14} className="mt-0.5 shrink-0 text-warn" />
          <p className="text-xs leading-relaxed text-warn/80">{data.tip}</p>
        </div>
      )}
    </div>
  )
}
