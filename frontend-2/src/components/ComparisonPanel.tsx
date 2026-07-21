import { X, TrendingDown, TrendingUp } from 'lucide-react';

interface ProviderCost {
  provider: string;
  totalCost: number;
  color: string;
  breakdown: { nodeId: string; label: string; category: string; monthlyCost: number }[];
}

interface ComparisonPanelProps {
  onClose: () => void;
  providers: ProviderCost[];
  currentProvider: string;
}

export default function ComparisonPanel({ onClose, providers, currentProvider }: ComparisonPanelProps) {
  const sorted = [...providers].sort((a, b) => a.totalCost - b.totalCost);
  const best = sorted[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-3xl rounded-2xl max-h-[85vh] overflow-y-auto" style={{ backgroundColor: '#15171F', border: '1px solid #262A38' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: '#262A38' }}>
          <h2 className="text-[16px] font-semibold font-['DM_Sans']">Provider Cost Comparison</h2>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#1D202B] transition-colors" style={{ color: '#5F6480' }}>
            <X size={16} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Bar chart */}
          <div className="flex items-end gap-4 h-40 px-4" style={{ borderBottom: '1px solid #262A38' }}>
            {sorted.map((p) => {
              const max = Math.max(...sorted.map((x) => x.totalCost));
              const height = (p.totalCost / max) * 100;
              const isBest = p === best;
              return (
                <div key={p.provider} className="flex-1 flex flex-col items-center gap-2">
                  <div className="text-[10px] font-semibold" style={{ color: isBest ? '#34D399' : '#979BB0' }}>
                    ${p.totalCost}/mo
                  </div>
                  <div
                    className="w-full rounded-t-md transition-all"
                    style={{
                      height: `${height}%`,
                      backgroundColor: p.color,
                      opacity: isBest ? 1 : 0.5,
                      minHeight: 20,
                    }}
                  />
                  <div className="flex items-center gap-1 text-[11px] font-semibold" style={{ color: p.color }}>
                    {p.provider.toUpperCase()}
                    {isBest && <TrendingDown size={12} className="text-[#34D399]" />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Saving callout */}
          <div className="rounded-xl p-4 text-center" style={{ background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.15)' }}>
            <div className="text-[12px] mb-1" style={{ color: '#979BB0' }}>
              {currentProvider.toUpperCase()} vs lowest-cost provider
            </div>
            <div className="text-[24px] font-bold font-['DM_Sans']" style={{ color: '#34D399' }}>
              Save ${Math.max(0, providers.find(p => p.provider === currentProvider)?.totalCost || 0) - best.totalCost}/mo
            </div>
            <div className="text-[11px] mt-1" style={{ color: '#979BB0' }}>
              by switching to <span className="font-semibold" style={{ color: best.color }}>{best.provider.toUpperCase()}</span>
            </div>
          </div>

          {/* Breakdown tables */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {sorted.map((p) => {
              const isBest = p === best;
              const isCurrent = p.provider === currentProvider;
              return (
                <div key={p.provider} className="rounded-xl" style={{ backgroundColor: '#0E0F14', border: isBest ? '1px solid rgba(52,211,153,0.3)' : '1px solid #262A38' }}>
                  <div className="px-4 py-2.5 border-b flex items-center justify-between" style={{ borderColor: '#262A38' }}>
                    <span className="text-[12px] font-semibold" style={{ color: p.color }}>{p.provider.toUpperCase()}</span>
                    <div className="flex items-center gap-1">
                      {isBest && <TrendingDown size={12} className="text-[#34D399]" />}
                      {isCurrent && <span className="text-[9px] px-1.5 py-0.25 rounded" style={{ backgroundColor: 'rgba(232,168,56,0.1)', color: '#E8A838' }}>Current</span>}
                    </div>
                  </div>
                  <div className="p-3 space-y-1.5">
                    {p.breakdown.map((b) => (
                      <div key={b.nodeId} className="flex items-center justify-between text-[11px]">
                        <span style={{ color: '#979BB0' }}>{b.label}</span>
                        <span style={{ color: '#ECEDF2' }}>${b.monthlyCost}</span>
                      </div>
                    ))}
                    <div className="pt-2 mt-2 border-t flex items-center justify-between text-[12px] font-semibold" style={{ borderColor: '#262A38' }}>
                      <span style={{ color: '#ECEDF2' }}>Total</span>
                      <span style={{ color: isBest ? '#34D399' : '#ECEDF2' }}>${p.totalCost}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}