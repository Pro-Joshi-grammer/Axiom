import {
  Star,
  TrendingUp,
  Wrench,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  X,
  DollarSign,
  ArrowRight,
  Loader2,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';

interface ScoreItem {
  label: string;
  score: number;
  icon: LucideIcon;
  color: string;
}

interface EvolutionItem {
  users: string;
  recommendation: string;
  confidence: string;
}

interface ArchitectureReviewProps {
  onClose: () => void;
  monthlyCost: number;
  potentialSavings: number;
  overallScore: number;
  scores: ScoreItem[];
  findings: { issue: string; suggestion: string; severity: string }[];
  evolution: EvolutionItem[];
  recommendations: string[];
  assumptions: string;
  loading?: boolean;
  error?: string;
}

export default function ArchitectureReview({
  onClose,
  monthlyCost,
  potentialSavings,
  overallScore,
  scores,
  findings,
  evolution,
  recommendations,
  assumptions,
  loading,
  error,
}: ArchitectureReviewProps) {
  const [expandedScore, setExpandedScore] = useState<string | null>(null);
  const [showEvolution, setShowEvolution] = useState(true);

  const scoreColor = (s: number) =>
    s >= 80 ? 'var(--status-good)' : s >= 60 ? 'var(--status-warning)' : 'var(--status-danger)';
  const scoreBg = (s: number) =>
    s >= 80 ? 'var(--status-good-bg)' : s >= 60 ? 'var(--status-warning-bg)' : 'var(--status-danger-bg)';
  const scoreBar = (s: number) =>
    s >= 80 ? 'var(--status-good)' : s >= 60 ? 'var(--status-warning)' : 'var(--status-danger)';

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div className="flex h-[85vh] w-[700px] flex-col rounded-xl border shadow-2xl overflow-hidden" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface-1)' }}>
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-3" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <Star size={16} style={{ color: 'var(--status-warning)' }} />
            <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Architecture Intelligence</div>
            {loading && (
              <div className="flex items-center gap-1.5">
                <Loader2 size={12} className="animate-spin" style={{ color: 'var(--accent-primary)' }} />
                <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Loading AI review...</span>
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 transition"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <X size={14} />
          </button>
        </div>

        {error && (
          <div className="mx-5 mt-3 rounded border px-3 py-2 text-[11px]" style={{ borderColor: 'var(--status-danger-bg)', backgroundColor: 'var(--status-danger-bg)', color: 'var(--status-danger)' }}>
            <div className="flex items-center gap-1.5">
              <AlertTriangle size={10} />
              {error}
            </div>
          </div>
        )}

        <div className="flex flex-1 overflow-hidden">
          {/* Left: Scores */}
          <div className="w-64 flex flex-col gap-0 overflow-y-auto border-r p-4" style={{ borderColor: 'var(--border)' }}>
            {/* Overall */}
            <div className="mb-4 rounded-lg p-3 text-center" style={{ backgroundColor: scoreBg(overallScore) }}>
              <div className="text-3xl font-bold" style={{ color: scoreColor(overallScore) }}>{overallScore}</div>
              <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Overall Score</div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-page)' }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${overallScore}%`, backgroundColor: scoreBar(overallScore) }}
                />
              </div>
            </div>

            {/* Cost */}
            <div className="mb-3 rounded-lg border p-3" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)' }}>
              <div className="flex items-center justify-between">
                <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Monthly Cost</div>
                <DollarSign size={10} style={{ color: 'var(--status-good)' }} />
              </div>
              <div className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>${monthlyCost.toFixed(0)}</div>
              {potentialSavings > 0 && (
                <div className="mt-1 text-[10px]" style={{ color: 'var(--status-good)' }}>
                  Save ${potentialSavings.toFixed(0)} with optimizations
                </div>
              )}
            </div>

            {/* Individual scores */}
            <div className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Breakdown</div>
            {scores.map((s) => {
              const Icon = s.icon;
              const isExpanded = expandedScore === s.label;
              return (
                <div
                  key={s.label}
                  className="mb-1.5 rounded border transition"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-page)')}
                >
                  <button
                    onClick={() => setExpandedScore(isExpanded ? null : s.label)}
                    className="flex w-full items-center justify-between px-3 py-2"
                  >
                    <div className="flex items-center gap-1.5">
                      <Icon size={11} style={{ color: s.color }} />
                      <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold" style={{ color: scoreColor(s.score) }}>{s.score}</span>
                      {isExpanded ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                    </div>
                  </button>
                  {isExpanded && (
                    <div className="px-3 pb-2">
                      <div className="h-1 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-page)' }}>
                        <div className="h-full rounded-full" style={{ width: `${s.score}%`, backgroundColor: scoreBar(s.score) }} />
                      </div>
                      <div className="mt-1 text-[9px]" style={{ color: 'var(--text-muted)' }}>
                        {s.score >= 80 ? 'Excellent' : s.score >= 60 ? 'Good' : 'Needs improvement'}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Details */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* Findings */}
            {findings.length > 0 && (
              <div className="mb-4">
                <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  <AlertTriangle size={10} style={{ color: 'var(--status-warning)' }} />
                  Potential Bottlenecks
                </div>
                <div className="flex flex-col gap-2">
                  {findings.map((f, i) => (
                    <div key={i} className="rounded border-l-2 p-2.5" style={{ borderLeftColor: 'var(--status-warning)', backgroundColor: 'var(--bg-page)' }}>
                      <div className="text-[11px] font-medium" style={{ color: 'var(--status-warning)' }}>{f.issue}</div>
                      <div className="mt-0.5 text-[10px]" style={{ color: 'var(--text-secondary)' }}>{f.suggestion}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Evolution */}
            <div className="mb-4">
              <button
                onClick={() => setShowEvolution(!showEvolution)}
                className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                <TrendingUp size={10} style={{ color: 'var(--status-good)' }} />
                Projected Evolution
                {showEvolution ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
              </button>
              {showEvolution && (
                <div className="relative ml-2 pl-4">
                  <div className="absolute left-0 top-1 bottom-1 w-px" style={{ backgroundColor: 'var(--border)' }} />
                  {evolution.map((e, i) => (
                    <div key={i} className="relative mb-3">
                      <div className="absolute -left-[18px] top-1.5 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--border-strong)' }} />
                      <div className="text-[10px] font-semibold" style={{ color: 'var(--status-good)' }}>{e.users}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{e.recommendation}</div>
                      <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>Confidence: {e.confidence}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recommendations */}
            <div className="mb-4">
              <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                <Wrench size={10} style={{ color: 'var(--status-info)' }} />
                Recommendations
              </div>
              <div className="flex flex-col gap-1.5">
                {recommendations.map((r, i) => (
                  <div key={i} className="flex items-start gap-1.5 rounded p-2" style={{ backgroundColor: 'var(--bg-page)' }}>
                    <ArrowRight size={10} className="mt-0.5 shrink-0" style={{ color: 'var(--status-info)' }} />
                    <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{r}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Assumptions */}
            <div className="rounded border p-2.5" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)' }}>
              <div className="mb-1 text-[9px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Assumptions
              </div>
              <div className="text-[10px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>{assumptions}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
