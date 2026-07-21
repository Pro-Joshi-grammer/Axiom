import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Server, Database, HardDrive, Zap, Globe, ArrowLeftRight } from 'lucide-react';
import type { Provider, Category } from '../types';

const CATEGORY_ICONS: Record<string, typeof Server> = {
  compute: Server, database: Database, storage: HardDrive,
  serverless: Zap, cdn: Globe, load_balancer: ArrowLeftRight,
};

const CATEGORY_COLORS: Record<string, string> = {
  compute: '#6366F1', database: '#06B6D4', storage: '#34D399',
  serverless: '#F59E0B', cdn: '#EC4899', load_balancer: '#8B5CF6',
};

const PROVIDER_BORDERS: Record<string, string> = {
  aws: '#FF9900', azure: '#0078D4', gcp: '#4285F4',
};

function CustomNode({ data }: NodeProps) {
  const { label, provider, category, tier, monthlyCost } = data as {
    label: string; provider: Provider; category: Category; tier: string; monthlyCost: number;
  };
  const Icon = CATEGORY_ICONS[category] || Server;
  const accent = CATEGORY_COLORS[category] || '#6366F1';
  const providerColor = PROVIDER_BORDERS[provider] || '#5F6480';

  return (
    <div
      className="relative rounded-xl border-2 min-w-[160px] overflow-hidden transition-shadow duration-200 hover:shadow-lg"
      style={{
        borderColor: providerColor,
        backgroundColor: '#15171F',
        boxShadow: `0 2px 8px ${providerColor}15, inset 0 1px 0 ${providerColor}20`,
      }}
    >
      {/* Top bar */}
      <div className="flex items-center gap-2 px-3 py-2" style={{ borderBottom: '1px solid #262A38', background: 'linear-gradient(180deg, rgba(255,255,255,0.04), transparent)' }}>
        <div className="flex h-6 w-6 items-center justify-center rounded-md" style={{ backgroundColor: `${accent}18` }}>
          <Icon size={13} style={{ color: accent }} />
        </div>
        <span className="text-[12px] font-semibold truncate font-['DM_Sans'] tracking-tight">{label}</span>
      </div>

      {/* Details */}
      <div className="px-3 py-2 space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-semibold uppercase tracking-wider" style={{ color: providerColor }}>{provider}</span>
          <span className="text-[9px] px-1.5 py-0.25 rounded font-medium uppercase tracking-wide" style={{ backgroundColor: `${accent}12`, color: accent }}>{tier}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[9px]" style={{ color: '#5F6480' }}>{category}</span>
          <span className="text-[11px] font-semibold" style={{ color: '#34D399' }}>${monthlyCost}/mo</span>
        </div>
      </div>

      <Handle type="target" position={Position.Top} className="!border-[#262A38] !bg-[#32374A] !w-2 !h-2" />
      <Handle type="source" position={Position.Bottom} className="!border-[#262A38] !bg-[#32374A] !w-2 !h-2" />
    </div>
  );
}

export default memo(CustomNode);