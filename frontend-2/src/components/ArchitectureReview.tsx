import { X, TrendingUp, Shield, AlertTriangle, Lightbulb } from 'lucide-react';

interface ReviewScore { label: string; score: number; color: string; }
interface Finding { issue: string; suggestion: string; severity: string; }

interface ArchitectureReviewProps {
  onClose: () => void;
  monthlyCost: number;
  potentialSavings: number;
  overallScore: number;
  scores: ReviewScore[];
  findings: Finding[];
  recommendations: string[];
}

export default function ArchitectureReview({
  onClose, monthlyCost, potentialSavings, overallScore, scores, findings, recommendations,
}: ArchitectureReviewProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl max-h-[85vh] overflow-y-auto" style={{ backgroundColor: '#15171F', border: '1px solid #262A38' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 z-10" style={{ backgroundColor: '#15171F', borderColor: '#262A38' }}>
          <h2 className="text-[16px] font-semibold font-['DM_Sans']">Architecture Review</h2>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#1D202B] transition-colors" style={{ color: '#5F6480' }}>
            <X size={16} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Score */}
          <div className="flex items-center gap-6 p-5 rounded-xl" style={{ backgroundColor: '#0E0F14', border: '1px solid #262A38' }}>
            <div className="relative flex items-center justify-center shrink-0">
              <svg width="80" height="80" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="#262A38" strokeWidth="5" />
                <circle cx="40" cy="40" r="34" fill="none" stroke="#E8A838" strokeWidth="5"
                  strokeDasharray={`${2 * Math.PI * 34 * overallScore / 100} ${2 * Math.PI * 34 * (100 - overallScore) / 100}`}
                  strokeLinecap="round" transform="rotate(-90 40 40)" />
              </svg>
              <span className="absolute text-[18px] font-bold font-['DM_Sans']" style={{ color: '#E8A838' }}>{overallScore}</span>
            </div>
            <div>
              <div className="text-[15px] font-semibold font-['DM_Sans'] mb-1">Overall Health Score</div>
              <div className="text-[12px]" style={{ color: '#979BB0' }}>Potential savings: ${potentialSavings}/mo</div>
            </div>
          </div>

          {/* Category scores */}
          <div className="grid grid-cols-2 gap-3">
            {scores.map((s) => (
              <div key={s.label} className="rounded-lg px-4 py-3" style={{ backgroundColor: '#0E0F14', border: '1px solid #262A38' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px]" style={{ color: '#979BB0' }}>{s.label}</span>
                  <span className="text-[14px] font-semibold" style={{ color: s.color }}>{s.score}</span>
                </div>
                <div className="h-1.5 rounded-full" style={{ backgroundColor: '#1D202B' }}>
                  <div className="h-1.5 rounded-full transition-all" style={{ width: `${s.score}%`, backgroundColor: s.color }} />
                </div>
              </div>
            ))}
          </div>

          {/* Findings */}
          <div>
            <h3 className="text-[12px] font-semibold mb-3 flex items-center gap-2" style={{ color: '#5F6480' }}>
              <AlertTriangle size={13} />
              FINDINGS ({findings.length})
            </h3>
            <div className="space-y-2">
              {findings.map((f, i) => (
                <div key={i} className="rounded-lg px-4 py-3" style={{ backgroundColor: '#0E0F14', border: '1px solid #262A38' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: f.severity === 'high' ? '#DC2626' : f.severity === 'medium' ? '#F59E0B' : '#34D399' }} />
                    <span className="text-[12px] font-medium">{f.issue}</span>
                  </div>
                  <p className="text-[11px] ml-3" style={{ color: '#979BB0' }}>{f.suggestion}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div>
            <h3 className="text-[12px] font-semibold mb-3 flex items-center gap-2" style={{ color: '#5F6480' }}>
              <Lightbulb size={13} />
              RECOMMENDATIONS
            </h3>
            <div className="space-y-1.5">
              {recommendations.map((r, i) => (
                <div key={i} className="flex items-start gap-2.5 px-4 py-2.5 rounded-lg" style={{ backgroundColor: '#0E0F14', border: '1px solid #262A38' }}>
                  <div className="flex h-5 w-5 items-center justify-center rounded-full shrink-0 text-[10px] font-bold" style={{ backgroundColor: 'rgba(232,168,56,0.12)', color: '#E8A838' }}>
                    {i + 1}
                  </div>
                  <span className="text-[12px]" style={{ color: '#979BB0' }}>{r}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Cost impact */}
          <div className="rounded-xl p-4 text-center" style={{ background: 'linear-gradient(135deg, rgba(232,168,56,0.08), rgba(217,119,6,0.04))', border: '1px solid rgba(232,168,56,0.15)' }}>
            <div className="text-[11px] mb-1" style={{ color: '#979BB0' }}>CURRENT MONTHLY COST</div>
            <div className="text-[28px] font-bold font-['DM_Sans'] tracking-tight" style={{ color: '#E8A838' }}>${monthlyCost}</div>
            <div className="text-[11px] mt-1" style={{ color: '#34D399' }}>
              Save up to ${potentialSavings}/mo by implementing recommendations
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}