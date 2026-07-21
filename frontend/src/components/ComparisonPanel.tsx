import { X, BarChart3, TrendingDown } from 'lucide-react';

interface ProviderCost {
  provider: string;
  totalCost: number;
  color: string;
  breakdown: { 
    nodeId: string; 
    label: string; 
    category: string; 
    cost: number;
    awsService?: string;
    azureService?: string;
    gcpService?: string;
  }[];
}

interface ComparisonPanelProps {
  onClose: () => void;
  providers: ProviderCost[];
  currentProvider: string;
}

export default function ComparisonPanel({ onClose, providers, currentProvider }: ComparisonPanelProps) {
  const maxCost = Math.max(...providers.map((p) => p.totalCost), 1);
  const cheapest = providers.reduce((a, b) => (a.totalCost < b.totalCost ? a : b));
  const current = providers.find((p) => p.provider === currentProvider) || providers[0];
  const savings = current ? current.totalCost - cheapest.totalCost : 0;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div className="flex h-[80vh] w-[650px] flex-col rounded-xl border shadow-2xl overflow-hidden" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface-1)' }}>
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-3" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <BarChart3 size={16} style={{ color: 'var(--status-good)' }} />
            <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Multi-Cloud Cost Comparison</div>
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

        <div className="flex flex-1 overflow-hidden">
          {/* Left: Chart */}
          <div className="w-72 flex flex-col gap-3 overflow-y-auto border-r p-4" style={{ borderColor: 'var(--border)' }}>
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Total Cost Comparison
            </div>

            {providers.map((p) => {
              const pct = (p.totalCost / maxCost) * 100;
              const isCheapest = p.provider === cheapest.provider;
              const isCurrent = p.provider === currentProvider;

              return (
                <div key={p.provider} className="relative">
                  <div className="mb-1 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: p.color }}
                      />
                      <span className="text-[11px] font-semibold uppercase" style={{ color: 'var(--text-secondary)' }}>
                        {p.provider}
                      </span>
                      {isCurrent && (
                        <span className="rounded px-1 py-0.5 text-[8px]" style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-muted)' }}>Current</span>
                      )}
                      {isCheapest && (
                        <span className="rounded px-1 py-0.5 text-[8px]" style={{ backgroundColor: 'var(--status-good-bg)', color: 'var(--status-good)' }}>
                          Best
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>${p.totalCost.toFixed(0)}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-page)' }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: p.color }}
                    />
                  </div>
                  {isCheapest && (
                    <div className="mt-1 text-[9px]" style={{ color: 'var(--status-good)' }}>
                      Cheapest option
                    </div>
                  )}
                </div>
              );
            })}

            {/* Savings */}
            {savings > 0 && (
              <div className="mt-2 rounded-lg border p-3" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--status-good-bg)' }}>
                <div className="flex items-center gap-1.5">
                  <TrendingDown size={12} style={{ color: 'var(--status-good)' }} />
                  <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--status-good)' }}>
                    Potential Savings
                  </div>
                </div>
                <div className="mt-1 text-lg font-bold" style={{ color: 'var(--status-good)' }}>
                  ${savings.toFixed(0)}/mo
                </div>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  Switch to {cheapest.provider.toUpperCase()} from {currentProvider.toUpperCase()}
                </div>
              </div>
            )}
          </div>

          {/* Right: Per-service */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="mb-3 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Per-Service Breakdown
            </div>
            <div className="flex flex-col gap-2">
              {current?.breakdown.map((b) => {
                const costs = providers.map((p) => {
                  const item = p.breakdown.find((x) => x.nodeId === b.nodeId);
                  return {
                    provider: p.provider,
                    cost: item?.cost ?? 0,
                    color: p.color,
                    serviceName: p.provider === 'aws' ? b.awsService : p.provider === 'azure' ? b.azureService : b.gcpService
                  };
                });
                const maxItemCost = Math.max(...costs.map((c) => c.cost), 1);
                const cheapestItem = costs.reduce((a, b) => (a.cost < b.cost ? a : b));

                return (
                  <div key={b.nodeId} className="rounded border p-2.5" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)' }}>
                    <div className="mb-2 flex items-center justify-between border-b pb-1.5" style={{ borderColor: 'var(--border)' }}>
                      <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{b.label}</span>
                      <span className="text-[8px] uppercase font-mono px-1.5 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-muted)' }}>
                        {b.category}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2">
                      {costs.map((c) => {
                        const pct = (c.cost / maxItemCost) * 100;
                        const isCheapest = c.provider === cheapestItem.provider;
                        return (
                          <div key={c.provider} className="flex flex-col gap-1">
                            <div className="flex items-center justify-between text-[10px]">
                              <div className="flex items-center gap-2">
                                <span className="font-bold uppercase text-[8px] px-1 rounded" style={{ backgroundColor: `${c.color}15`, color: c.color }}>
                                  {c.provider}
                                </span>
                                <span style={{ color: 'var(--text-secondary)' }}>
                                  {c.serviceName || 'No equivalent service found'}
                                </span>
                              </div>
                              <span className="font-semibold" style={{ color: isCheapest ? 'var(--status-good)' : 'var(--text-primary)' }}>
                                ${c.cost.toFixed(0)}/mo
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="h-1 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-surface-2)' }}>
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{ width: `${pct}%`, backgroundColor: c.color }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
