import { useState, useEffect, useCallback } from 'react';
import { useReactFlow } from '@xyflow/react';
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
  Search,
  ChevronDown,
  ChevronRight,
  LayoutTemplate,
  Loader2,
  AlertCircle,
  type LucideIcon,
} from 'lucide-react';
import type { Provider, ServiceCatalog, ServiceInfo } from '../api';
import { api } from '../api';
import { genId } from '../graphStore';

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

// Map backend categories to UI categories
const UI_CATEGORIES = [
  { id: 'compute', backendCats: ['compute', 'serverless'], label: 'Compute', icon: Server },
  { id: 'database', backendCats: ['database'], label: 'Database', icon: Database },
  { id: 'storage', backendCats: ['storage'], label: 'Storage', icon: HardDrive },
  { id: 'networking', backendCats: ['cdn', 'load_balancer'], label: 'Networking', icon: Wifi },
  { id: 'security', backendCats: [], label: 'Security', icon: Shield },
  { id: 'monitoring', backendCats: [], label: 'Monitoring', icon: Activity },
];

const PROVIDER_COLOR: Record<Provider, string> = {
  aws: '#FF9900',
  azure: '#0078D4',
  gcp: '#4285F4',
};

const TEMPLATES = [
  { id: '3tier', label: '3 Tier Web App', services: 5 },
  { id: 'microservices', label: 'Microservices', services: 8 },
  { id: 'saas', label: 'AI SaaS', services: 7 },
  { id: 'rag', label: 'RAG Stack', services: 6 },
  { id: 'streaming', label: 'Streaming Platform', services: 9 },
  { id: 'healthcare', label: 'Healthcare', services: 10 },
  { id: 'chat', label: 'Chat App', services: 5 },
  { id: 'fintech', label: 'Fintech', services: 8 },
];

interface NodePaletteProps {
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

export default function NodePalette({ enabledProviders, onLoadTemplate }: NodePaletteProps) {
  const [activeTab, setActiveTab] = useState<'components' | 'templates'>('components');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['compute', 'database']));
  const [activeProvider, setActiveProvider] = useState<Provider | null>(null);
  const [catalog, setCatalog] = useState<ServiceCatalog | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState('');

  // Fetch service catalog on mount
  useEffect(() => {
    setCatalogLoading(true);
    api.getServiceCatalog()
      .then((data) => {
        setCatalog(data);
        setCatalogError('');
      })
      .catch((err) => {
        console.error('[NodePalette] Failed to fetch service catalog:', err);
        setCatalogError('Failed to load service catalog. Backend may be offline.');
      })
      .finally(() => setCatalogLoading(false));
  }, []);

  // When enabledProviders changes, set the active provider to the first one
  useEffect(() => {
    if (enabledProviders.length > 0) {
      setActiveProvider(enabledProviders[0]);
    } else {
      setActiveProvider(null);
    }
  }, [enabledProviders]);

  const toggleCategory = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onDragStart = (e: React.DragEvent, item: DragItem) => {
    e.dataTransfer.setData('application/reactflow', JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'move';
  };

  // Get services for a provider and UI category
  const getServices = useCallback((provider: Provider, uiCategoryId: string): ServiceInfo[] => {
    if (!catalog) return [];
    const providerData = catalog[provider];
    if (!providerData) return [];

    const uiCat = UI_CATEGORIES.find((c) => c.id === uiCategoryId);
    if (!uiCat) return [];

    const services: ServiceInfo[] = [];
    for (const backendCat of uiCat.backendCats) {
      const catServices = providerData[backendCat];
      if (catServices) {
        services.push(...catServices);
      }
    }
    return services;
  }, [catalog]);

  // Filter services by search
  const filterServices = (services: ServiceInfo[]): ServiceInfo[] => {
    if (!search.trim()) return services;
    const q = search.toLowerCase();
    return services.filter(
      (s) =>
        s.displayName.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
    );
  };

  // Get all services for the active provider across all categories
  const getAllServices = useCallback((): { category: string; services: ServiceInfo[] }[] => {
    if (!activeProvider || !catalog) return [];
    return UI_CATEGORIES.map((uiCat) => ({
      category: uiCat.id,
      services: filterServices(getServices(activeProvider, uiCat.id)),
    })).filter((g) => g.services.length > 0);
  }, [activeProvider, catalog, search, getServices]);

  const groupedServices = getAllServices();

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-1)' }}>
      {/* Search */}
      <div className="border-b p-2" style={{ borderColor: 'var(--border)' }}>
        <div className="relative">
          <Search size={11} className="absolute left-2 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services..."
            className="w-full rounded border py-1.5 pl-7 pr-2 text-[10px] outline-none"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-page)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
      </div>

      {/* Provider tabs - only show when multiple providers selected */}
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

      {/* Loading / Error */}
      {catalogLoading && (
        <div className="flex items-center justify-center gap-1.5 p-4 text-[10px]" style={{ color: 'var(--text-muted)' }}>
          <Loader2 size={12} className="animate-spin" />
          Loading service catalog...
        </div>
      )}
      {catalogError && (
        <div className="flex items-center gap-1.5 p-4 text-[10px]" style={{ color: 'var(--status-danger)' }}>
          <AlertCircle size={12} />
          {catalogError}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b" style={{ borderColor: 'var(--border)' }}>
        <button
          onClick={() => setActiveTab('components')}
          className="flex-1 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition"
          style={{
            color: activeTab === 'components' ? 'var(--accent-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'components' ? '2px solid var(--accent-primary)' : '2px solid transparent',
          }}
        >
          Components
        </button>
        <button
          onClick={() => setActiveTab('templates')}
          className="flex-1 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition"
          style={{
            color: activeTab === 'templates' ? 'var(--accent-primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'templates' ? '2px solid var(--accent-primary)' : '2px solid transparent',
          }}
        >
          Templates
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-1.5">
        {activeTab === 'components' && catalog && (
          <>
            {groupedServices.length === 0 && !search && (
              <div className="text-[10px] p-2 text-center" style={{ color: 'var(--text-muted)' }}>
                No services available for {activeProvider?.toUpperCase()}. Run the pricing refresh to fetch services.
              </div>
            )}
            {groupedServices.length === 0 && search && (
              <div className="text-[10px] p-2 text-center" style={{ color: 'var(--text-muted)' }}>
                No services match &quot;{search}&quot;.
              </div>
            )}
            {groupedServices.map((group) => {
              const CatIcon = CATEGORY_ICONS[group.category] || Server;
              const isExpanded = expanded.has(group.category);
              return (
                <div key={group.category} className="mb-0.5">
                  <button
                    onClick={() => toggleCategory(group.category)}
                    className="flex w-full items-center gap-1.5 rounded px-2 py-1.5 text-[10px] transition"
                    style={{ color: 'var(--text-muted)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {isExpanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
                    <CatIcon size={10} />
                    <span className="font-semibold uppercase tracking-wider">{CATEGORY_LABELS[group.category] || group.category}</span>
                    <span className="ml-auto" style={{ color: 'var(--text-muted)' }}>{group.services.length}</span>
                  </button>
                  {isExpanded && (
                    <div className="flex flex-col gap-0.5 pl-5 pr-1">
                      {group.services.map((svc) => {
                        const color = activeProvider ? PROVIDER_COLOR[activeProvider] : '#888';
                        // Determine the backend category for this service
                        const uiCat = UI_CATEGORIES.find((c) => c.id === group.category);
                        const backendCat = uiCat?.backendCats.find((bc) =>
                          catalog[activeProvider!]?.[bc]?.some((s) => s.id === svc.id)
                        ) || 'compute';
                        return (
                          <div
                            key={svc.id}
                            draggable
                            onDragStart={(e) =>
                              onDragStart(e, {
                                label: svc.displayName,
                                category: backendCat,
                                provider: activeProvider!,
                                serviceName: svc.id,
                                tier: 'medium',
                              })
                            }
                            className="flex cursor-grab items-center gap-1.5 rounded border px-2 py-1.5 text-[11px] transition"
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
                              className="ml-auto h-1.5 w-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: color }}
                            />
                            <span className="truncate">{svc.displayName}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}

        {activeTab === 'templates' && (
          <div className="flex flex-col gap-1">
            {TEMPLATES.map((template) => (
              <button
                key={template.id}
                onClick={() => onLoadTemplate?.(template.id)}
                className="flex items-center gap-2 rounded px-2 py-1.5 text-left text-[11px] transition"
                style={{ color: 'var(--text-secondary)' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <LayoutTemplate size={12} style={{ color: 'var(--text-muted)' }} />
                <div className="flex-1">
                  <div>{template.label}</div>
                  <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>
                    {template.services} services
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Provider chips */}
      <div className="border-t p-2" style={{ borderColor: 'var(--border)' }}>
        <div className="mb-1.5 text-[9px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Active Providers
        </div>
        <div className="flex flex-wrap gap-1">
          {enabledProviders.map((p) => (
            <div
              key={p}
              className="rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase"
              style={{
                color: PROVIDER_COLOR[p],
                backgroundColor: `${PROVIDER_COLOR[p]}15`,
              }}
            >
              {p}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Hook used by App to handle drop
export function useDropHandler() {
  const { addNodes, screenToFlowPosition } = useReactFlow();

  return (e: React.DragEvent) => {
    e.preventDefault();
    const data = e.dataTransfer.getData('application/reactflow');
    if (!data) return;
    const svc: DragItem = JSON.parse(data);
    const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });

    addNodes({
      id: genId(),
      type: 'custom',
      position,
      data: {
        label: svc.label,
        category: svc.category as any,
        provider: svc.provider,
        tier: svc.tier || 'medium',
        serviceName: svc.serviceName,
      },
    });
  };
}
