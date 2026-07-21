import { useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  Server,
  Database,
  HardDrive,
  Cloud,
  Globe,
  ArrowLeftRight,
  Copy,
  Trash2,
  Info,
  type LucideIcon,
} from 'lucide-react';
import type { RFNodeData } from '../graphStore';
import type { Provider } from '../api';
import { useGraphStore } from '../graphStore';
import { useWorkspaceLayout } from '../stores/useWorkspaceLayout';

const ICON_MAP: Record<string, LucideIcon> = {
  compute: Server,
  database: Database,
  storage: HardDrive,
  serverless: Cloud,
  cdn: Globe,
  load_balancer: ArrowLeftRight,
};

const PROVIDER_COLOR: Record<Provider, string> = {
  aws: '#FF9900',
  azure: '#0078D4',
  gcp: '#4285F4',
};

const REGION_NAMES: Record<string, string> = {
  'us-east-1': 'Virginia',
  'us-west-1': 'N. California',
  'us-west-2': 'Oregon',
  'eu-west-1': 'Ireland',
  'eu-central-1': 'Frankfurt',
  'ap-south-1': 'Mumbai',
  'ap-south-2': 'Hyderabad',
  'ap-southeast-1': 'Singapore',
  'ap-northeast-1': 'Tokyo',
  'eastus': 'East US',
  'westus': 'West US',
  'westeurope': 'West Europe',
  'northeurope': 'North Europe',
  'southindia': 'South India',
  'westindia': 'West India',
  'us-east1': 'South Carolina',
  'us-west1': 'Oregon',
  'us-central1': 'Iowa',
  'europe-west1': 'Belgium',
  'asia-south1': 'Mumbai',
};

function getSkusText(data: RFNodeData): string {
  const config = data.config || {};
  
  if (['cdn', 'load_balancer', 'security', 'monitoring', 'networking'].includes(data.category)) {
    return `${data.tier.charAt(0).toUpperCase() + data.tier.slice(1)} Tier`;
  }

  if (data.serviceName === 'aws-ec2') return config.type || config.instanceType || 't3.medium';
  if (data.serviceName === 'aws-rds') {
    if (data.tier === 'small') return 'db.t3.small';
    if (data.tier === 'large') return 'db.m5.large';
    return 'db.t3.medium';
  }
  if (data.serviceName === 'azure-vm') return config.type || config.size || 'Standard_B2s';
  if (data.serviceName === 'azure-postgres') {
    if (data.tier === 'small') return 'B_Standard_B1ms';
    if (data.tier === 'large') return 'GP_Gen5_4';
    return 'B_Standard_B1ms';
  }
  if (data.serviceName === 'gcp-compute') return config.type || config.machineType || 'e2-medium';
  if (data.serviceName === 'gcp-cloud-sql') {
    if (data.tier === 'small') return 'db-f1-micro';
    if (data.tier === 'large') return 'db-n1-standard-2';
    return 'db-g1-small';
  }
  
  if (data.tier === 'small') return 't3.small';
  if (data.tier === 'medium') return 't3.medium';
  if (data.tier === 'large') return 'm5.large';
  return 't3.medium';
}

export default function CustomNode({ id, data, selected }: { id: string; data: RFNodeData; selected?: boolean }) {
  const Icon = ICON_MAP[data.category] || Server;
  const color = PROVIDER_COLOR[data.provider] || '#888';
  const skuText = getSkusText(data);
  const regionName = REGION_NAMES[data.region || ''] || data.region || 'Virginia';

  const { removeNode } = useGraphStore();
  const { openAiAssistant } = useWorkspaceLayout();
  const [isToolbarHovered, setIsToolbarHovered] = useState(false);

  const showToolbar = !!selected || isToolbarHovered;

  return (
    <div className="group relative">
      {/* 5.1 Fix hover toolbar flicker: Show only when selected or hovered */}
      {showToolbar && (
        <div
          className="absolute -top-7 left-1/2 z-10 flex -translate-x-1/2 items-center gap-0.5 rounded px-1.5 py-0.5 shadow-lg"
          style={{ backgroundColor: 'var(--bg-surface-2)', border: '1px solid var(--border)' }}
          onMouseEnter={() => setIsToolbarHovered(true)}
          onMouseLeave={() => setIsToolbarHovered(false)}
        >
          <button
            onClick={() => {
              const store = useGraphStore.getState();
              const newId = `node-${Date.now()}`;
              store.addNode({
                id: newId,
                type: 'custom',
                position: { x: 50, y: 50 }, // offset
                data: { ...data, label: `${data.label} (Copy)` }
              });
            }}
            className="rounded p-0.5 transition hover:bg-surface-3"
            style={{ color: 'var(--text-muted)' }}
            title="Copy"
          >
            <Copy size={10} />
          </button>
          <button
            onClick={() => removeNode(id)}
            className="rounded p-0.5 transition hover:bg-surface-3"
            style={{ color: 'var(--status-danger)' }}
            title="Delete"
          >
            <Trash2 size={10} />
          </button>
          <button
            onClick={() => openAiAssistant()}
            className="rounded p-0.5 transition hover:bg-surface-3"
            style={{ color: 'var(--accent-primary)' }}
            title="Ask AI"
          >
            <Info size={10} />
          </button>
        </div>
      )}

      <div
        className="relative rounded-lg border px-3 py-2 text-xs shadow-lg transition"
        style={{
          borderColor: selected ? 'var(--accent-primary)' : 'var(--border)',
          borderWidth: selected ? '2px' : '1px',
          backgroundColor: 'var(--bg-surface-1)',
          borderLeftColor: color,
          borderLeftWidth: 4,
        }}
        onMouseEnter={(e) => {
          if (!selected) e.currentTarget.style.borderColor = 'var(--border-strong)';
        }}
        onMouseLeave={(e) => {
          if (!selected) e.currentTarget.style.borderColor = 'var(--border)';
        }}
      >
        {/* Handles: Top + Bottom + Left + Right */}
        <Handle type="target" position={Position.Top} className="!w-1.5 !h-1.5 !border-0" style={{ backgroundColor: 'var(--border-strong)' }} />
        <Handle type="target" position={Position.Left} className="!w-1.5 !h-1.5 !border-0" style={{ backgroundColor: 'var(--border-strong)' }} />

        <div className="flex items-start gap-2 min-w-[150px]">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md animate-fade-in"
            style={{ backgroundColor: `${color}15` }}
          >
            <Icon size={18} style={{ color }} />
          </div>
          <div className="flex-1 min-w-0">
            {/* Display technical name or custom label */}
            <div className="font-semibold leading-tight truncate" style={{ color: 'var(--text-primary)' }}>
              {data.label}
            </div>
            
            {/* Technical SKU ID */}
            <div className="mt-0.5 text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
              {skuText}
            </div>

            {/* Readability: Human-readable region label first */}
            <div className="flex items-center gap-1.5 mt-1">
              <span
                className="rounded px-1 py-0.2 text-[8px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: `${color}15`, color }}
              >
                {data.provider}
              </span>
              <span className="text-[9px] font-medium" style={{ color: 'var(--text-muted)' }}>
                {regionName}
              </span>
            </div>
          </div>

          {/* Pricing layout — equal visual weight for monthly/hourly */}
          <div className="text-right shrink-0 border-l pl-2 flex flex-col justify-center" style={{ borderColor: 'var(--border)' }}>
            {data.monthlyCost !== undefined && (
              <div className="flex flex-col gap-0.5">
                <div>
                  <span className="text-[14px] font-extrabold leading-none" style={{ color: 'var(--text-primary)' }}>
                    ${data.monthlyCost.toFixed(0)}
                  </span>
                  <span className="text-[7px] block text-muted leading-none">/mo</span>
                </div>
                <div className="border-t pt-0.5 mt-0.5" style={{ borderColor: 'var(--border)' }}>
                  <span className="text-[10px] font-bold leading-none" style={{ color: 'var(--text-secondary)' }}>
                    ${(data.monthlyCost / 730).toFixed(2)}
                  </span>
                  <span className="text-[7px] block text-muted leading-none">/hr</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <Handle type="source" position={Position.Bottom} className="!w-1.5 !h-1.5 !border-0" style={{ backgroundColor: 'var(--border-strong)' }} />
        <Handle type="source" position={Position.Right} className="!w-1.5 !h-1.5 !border-0" style={{ backgroundColor: 'var(--border-strong)' }} />
      </div>
    </div>
  );
}
