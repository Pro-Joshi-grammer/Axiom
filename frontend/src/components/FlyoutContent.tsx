import { useState, useEffect } from 'react';
import {
  Server,
  Database,
  HardDrive,
  Cloud,
  Globe,
  ArrowLeftRight,
  Shield,
  Activity,
  Wifi,
  LayoutTemplate,
  type LucideIcon,
} from 'lucide-react';
import type { Provider } from '../api';
import { useWorkspaceLayout } from '../stores/useWorkspaceLayout';
import { TEMPLATES } from '../data/templates';
import { getAllServices, type ServiceConfig } from '../services/cloudApi';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  compute: Server,
  database: Database,
  storage: HardDrive,
  serverless: Cloud,
  cdn: Globe,
  load_balancer: ArrowLeftRight,
  security: Shield,
  monitoring: Activity,
  networking: Wifi,
};

const CATEGORY_LABELS: Record<string, string> = {
  compute: 'Compute',
  database: 'Database',
  storage: 'Storage',
  serverless: 'Serverless',
  cdn: 'CDN',
  load_balancer: 'Load Balancer',
  security: 'Security',
  monitoring: 'Monitoring',
  networking: 'Networking',
};

const PROVIDER_COLOR: Record<Provider, string> = {
  aws: '#FF9900',
  azure: '#0078D4',
  gcp: '#4285F4',
};

interface FlyoutContentProps {
  category: string;
  enabledProviders: Provider[];
  onLoadTemplate?: (id: string) => void;
}

interface DragItem {
  label: string;
  category: string;
  provider: Provider;
  serviceName: string;
  tier: 'small' | 'medium' | 'large';
}

export default function FlyoutContent({ category, enabledProviders, onLoadTemplate }: FlyoutContentProps) {
  const [activeProvider, setActiveProvider] = useState<Provider>(enabledProviders[0] || 'aws');
  const [services, setServices] = useState<ServiceConfig[]>([]);
  const [search, setSearch] = useState('');
  const { setLeftNavCategory } = useWorkspaceLayout();

  // Load services for the selected category
  useEffect(() => {
    getAllServices().then((all) => {
      setServices(all);
    });
  }, []);

  const onDragStart = (e: React.DragEvent, item: DragItem) => {
    e.dataTransfer.setData('application/reactflow', JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'move';
  };

  // If this is the templates category, show templates
  if (category === 'templates') {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            Templates
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                onLoadTemplate?.(t.id);
                setLeftNavCategory(null);
              }}
              className="flex flex-col w-full rounded-lg border px-3 py-2.5 mb-1.5 text-left transition"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-strong)';
                e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.backgroundColor = 'var(--bg-page)';
              }}
            >
              <div className="flex items-center gap-2">
                <LayoutTemplate size={14} style={{ color: 'var(--accent-primary)' }} />
                <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>{t.name}</span>
              </div>
              <div className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>{t.description}</div>
              <div className="text-[9px] mt-1" style={{ color: 'var(--text-muted)' }}>
                {t.graph.nodes.length} nodes • {t.tags.join(', ')}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Map the nav category to service categories
  const categoryMap: Record<string, string[]> = {
    compute: ['compute'],
    database: ['database'],
    storage: ['storage'],
    networking: ['cdn', 'load_balancer', 'networking'],
    security: ['security'],
    monitoring: ['monitoring'],
    favorites: [],
    ai: ['ai'],
  };
  const matchingCategories = categoryMap[category] || [category];

  const filteredServices = services
    .filter((s) => s.provider === activeProvider)
    .filter((s) => matchingCategories.includes(s.category))
    .filter((s) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return s.displayName.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
    });

  const catLabel = CATEGORY_LABELS[category] || category;
  const CatIcon = CATEGORY_ICONS[category] || Server;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b" style={{ borderColor: 'var(--border)' }}>
        <CatIcon size={14} style={{ color: 'var(--accent-primary)' }} />
        <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
          {catLabel}
        </div>
        <span className="ml-auto text-[10px]" style={{ color: 'var(--text-muted)' }}>
          {filteredServices.length}
        </span>
      </div>

      {/* Provider tabs */}
      {enabledProviders.length > 1 && (
        <div className="flex border-b" style={{ borderColor: 'var(--border)' }}>
          {enabledProviders.map((p) => (
            <button
              key={p}
              onClick={() => setActiveProvider(p)}
              className="flex-1 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition"
              style={{
                color: activeProvider === p ? PROVIDER_COLOR[p] : 'var(--text-muted)',
                borderBottom: activeProvider === p ? `2px solid ${PROVIDER_COLOR[p]}` : '2px solid transparent',
              }}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Search */}
      <div className="px-2 py-1.5 border-b" style={{ borderColor: 'var(--border)' }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${catLabel}...`}
          className="w-full rounded border px-2 py-1 text-[10px] outline-none"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--bg-page)',
            color: 'var(--text-primary)',
          }}
        />
      </div>

      {/* Services */}
      <div className="flex-1 overflow-y-auto p-1.5">
        {filteredServices.length === 0 && (
          <div className="text-[10px] p-2 text-center" style={{ color: 'var(--text-muted)' }}>
            No services available{search ? ` matching "${search}"` : ''}.
          </div>
        )}
        {filteredServices.map((svc) => {
          const color = PROVIDER_COLOR[svc.provider as Provider] || '#888';
          return (
            <div
              key={svc.id}
              draggable
              onDragStart={(e) =>
                onDragStart(e, {
                  label: svc.displayName,
                  category: svc.category,
                  provider: svc.provider as Provider,
                  serviceName: svc.id,
                  tier: 'medium',
                })
              }
              className="flex cursor-grab items-center gap-2 rounded border px-2.5 py-2 mb-0.5 text-[11px] transition"
              style={{
                borderColor: 'transparent',
                color: 'var(--text-secondary)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'transparent';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
              title={svc.description}
            >
              <div
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: color }}
              />
              <div className="flex-1 min-w-0">
                <div className="truncate font-medium">{svc.displayName}</div>
                <div className="text-[9px] truncate" style={{ color: 'var(--text-muted)' }}>{svc.description}</div>
              </div>
              {svc.serverless && (
                <span className="text-[8px] px-1 py-0.5 rounded" style={{ backgroundColor: 'var(--status-good-bg)', color: 'var(--status-good)' }}>
                  Serverless
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
