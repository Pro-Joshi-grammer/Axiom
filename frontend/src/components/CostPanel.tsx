import { useState, useEffect } from 'react';
import { useGraphStore } from '../graphStore';
import { api, type PriceResponse } from '../api';
import { DollarSign, BarChart3, ChevronDown, ChevronUp, type LucideIcon } from 'lucide-react';
import { Server, Database, HardDrive, Cloud, Globe, ArrowLeftRight } from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  compute: Server,
  database: Database,
  storage: HardDrive,
  serverless: Cloud,
  cdn: Globe,
  load_balancer: ArrowLeftRight,
};

const PROVIDER_COLOR: Record<string, string> = {
  aws: '#FF9900',
  azure: '#0078D4',
  gcp: '#4285F4',
};

export default function CostPanel() {
  const [priceData, setPriceData] = useState<PriceResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [showComparison, setShowComparison] = useState(false);
  const { toGraph, nodes } = useGraphStore();

  // Recompute cost whenever nodes change
  useEffect(() => {
    if (nodes.length === 0) {
      setPriceData(null);
      return;
    }

    const timer = setTimeout(() => {
      setLoading(true);
      const graph = toGraph();
      api
        .priceGraph(graph)
        .then((data) => {
          setPriceData(data);
          // Update node costs in store
          const store = useGraphStore.getState();
          data.breakdown.forEach((b) => {
            store.updateNodeData(b.nodeId, { monthlyCost: b.monthlyCost });
          });
        })
        .catch((err: any) => {
          console.error('[CostPanel] priceGraph error:', err.message || err);
          setPriceData(null);
        })
        .finally(() => setLoading(false));
    }, 500); // debounce

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes]);

  if (nodes.length === 0) return null;

  return (
    <div className="absolute bottom-2 left-2 z-10 flex flex-col rounded-lg border shadow-xl max-w-xs" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface-1)' }}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between gap-2 px-3 py-2"
      >
        <div className="flex items-center gap-2">
          <DollarSign size={14} style={{ color: 'var(--status-good)' }} />
          <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Cost
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-bold" style={{ color: 'var(--text-primary)' }}>
            {loading ? '...' : `$${priceData?.totalCost.toFixed(2) ?? '0.00'}/mo`}
          </span>
          {expanded ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
        </div>
      </button>

      {expanded && (
        <div className="border-t px-3 py-2" style={{ borderColor: 'var(--border)' }}>
          {/* Breakdown */}
          <div className="flex flex-col gap-1 mb-2">
            {priceData?.breakdown.map((b) => {
              const Icon = ICON_MAP[b.category] || Server;
              return (
                <div key={b.nodeId} className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                    <Icon size={10} />
                    {b.label}
                  </div>
                  <div className="font-mono" style={{ color: 'var(--text-secondary)' }}>${b.monthlyCost.toFixed(2)}</div>
                </div>
              );
            })}
          </div>

          {/* Comparison toggle */}
          <button
            onClick={() => setShowComparison(!showComparison)}
            className="flex w-full items-center justify-center gap-1 rounded border px-2 py-1 text-[10px] transition"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', backgroundColor: 'var(--bg-surface-2)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-page)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
          >
            <BarChart3 size={10} />
            {showComparison ? 'Hide' : 'Show'} Multi-Cloud Comparison
          </button>

          {showComparison && priceData?.comparison && (
            <div className="mt-2 flex flex-col gap-1">
              {priceData.comparison.map((c) => (
                <div
                  key={c.provider}
                  className="flex items-center justify-between rounded border px-2 py-1"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-1.5">
                    <div
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: PROVIDER_COLOR[c.provider] }}
                    />
                    <span className="text-[10px] uppercase font-semibold" style={{ color: PROVIDER_COLOR[c.provider] }}>
                      {c.provider}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold" style={{ color: 'var(--text-primary)' }}>
                    ${c.totalCost.toFixed(2)}/mo
                  </div>
                </div>
              ))}
              {/* Best provider */}
              {(() => {
                const cheapest = priceData.comparison.reduce((a, b) =>
                  a.totalCost < b.totalCost ? a : b
                );
                return (
                  <div className="mt-1 text-[10px] text-center" style={{ color: 'var(--status-good)' }}>
                    Cheapest: {cheapest.provider.toUpperCase()} saves ${(priceData.totalCost - cheapest.totalCost).toFixed(2)}/mo
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
