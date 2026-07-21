import { useState } from 'react';
import { useGraphStore } from '../graphStore';
import { api } from '../api';
import type { Provider, Category, Tier } from '../api';
import {
  Trash2,
  Info,
  type LucideIcon,
  Server,
  Database,
  HardDrive,
  Cloud,
  Globe,
  ArrowLeftRight,
} from 'lucide-react';

const CATEGORIES: { value: Category; label: string; icon: LucideIcon }[] = [
  { value: 'compute', label: 'Compute', icon: Server },
  { value: 'database', label: 'Database', icon: Database },
  { value: 'storage', label: 'Storage', icon: HardDrive },
  { value: 'serverless', label: 'Serverless', icon: Cloud },
  { value: 'cdn', label: 'CDN', icon: Globe },
  { value: 'load_balancer', label: 'Load Balancer', icon: ArrowLeftRight },
];

const PROVIDERS: Provider[] = ['aws', 'azure', 'gcp'];
const TIERS: Tier[] = ['small', 'medium', 'large'];

const PROVIDER_COLOR: Record<Provider, string> = {
  aws: '#FF9900',
  azure: '#0078D4',
  gcp: '#4285F4',
};

export default function NodeContextMenu() {
  const { nodes, contextMenuNodeId, contextMenuPosition, updateNodeData, removeNode, setContextMenu } =
    useGraphStore();

  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState('');

  const node = nodes.find((n) => n.id === contextMenuNodeId);
  if (!node || !contextMenuPosition) return null;

  const { x, y } = contextMenuPosition;

  const handleExplain = async () => {
    setExplaining(true);
    try {
      const res = await api.explainNode(node.data.category, node.data.provider, node.data.tier, node.data.label);
      setExplanation(res.explanation);
    } catch {
      setExplanation('Failed to fetch explanation.');
    } finally {
      setExplaining(false);
    }
  };

  return (
    <div
      className="fixed z-50 w-56 rounded-lg border p-2 shadow-2xl"
      style={{ left: x, top: y, borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface-1)' }}
    >
      {/* Provider */}
      <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Provider</div>
      <div className="mb-2 flex gap-1">
        {PROVIDERS.map((p) => (
          <button
            key={p}
            onClick={() => updateNodeData(node.id, { provider: p })}
            className={`flex-1 rounded px-1 py-1 text-[10px] uppercase font-semibold transition ${
              node.data.provider === p ? 'ring-1 ring-white' : ''
            }`}
            style={{
              backgroundColor: node.data.provider === p ? `${PROVIDER_COLOR[p]}30` : 'var(--bg-page)',
              color: node.data.provider === p ? PROVIDER_COLOR[p] : 'var(--text-muted)',
            }}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Tier */}
      <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Tier</div>
      <div className="mb-2 flex gap-1">
        {TIERS.map((t) => (
          <button
            key={t}
            onClick={() => updateNodeData(node.id, { tier: t })}
            className="flex-1 rounded border px-1 py-1 text-[10px] capitalize transition"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: node.data.tier === t ? 'var(--bg-surface-2)' : 'var(--bg-page)',
              color: node.data.tier === t ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Category */}
      <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Service</div>
      <div className="mb-2 grid grid-cols-2 gap-1">
        {CATEGORIES.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.value}
              onClick={() => updateNodeData(node.id, { category: c.value, label: c.label })}
              className="flex items-center gap-1 rounded border px-1 py-1 text-[10px] transition"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: node.data.category === c.value ? 'var(--bg-surface-2)' : 'var(--bg-page)',
                color: node.data.category === c.value ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              <Icon size={10} />
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Actions */}
      <div className="border-t pt-2" style={{ borderColor: 'var(--border)' }}>
        <button
          onClick={handleExplain}
          className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-[11px] transition"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          <Info size={12} />
          {explaining ? 'Explaining...' : 'Explain Node'}
        </button>
        {explanation && (
          <div className="mt-1 rounded p-2 text-[10px] leading-relaxed" style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-secondary)' }}>
            {explanation}
          </div>
        )}
        <button
          onClick={() => {
            removeNode(node.id);
            setContextMenu(null, null);
          }}
          className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-[11px] transition"
          style={{ color: 'var(--status-danger)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--status-danger-bg)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          <Trash2 size={12} />
          Delete
        </button>
      </div>

      {/* Close */}
      <button
        onClick={() => setContextMenu(null, null)}
        className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full text-[10px]"
        style={{ backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }}
      >
        ×
      </button>
    </div>
  );
}
