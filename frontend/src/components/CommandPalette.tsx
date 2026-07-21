import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search,
  X,
  Server,
  Database,
  HardDrive,
  Cloud,
  Globe,
  ArrowLeftRight,
  Shield,
  Activity,
  Wifi,
  type LucideIcon,
} from 'lucide-react';
import type { Provider } from '../api';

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

const PROVIDER_COLOR: Record<Provider, string> = {
  aws: '#FF9900',
  azure: '#0078D4',
  gcp: '#4285F4',
};

// Service aliases for improved search matching
const SERVICE_ALIASES: Record<string, string[]> = {
  lambda: ['serverless', 'function', 'faas'],
  redis: ['cache', 'elasticache', 'in-memory'],
  rds: ['database', 'relational', 'sql', 'postgres', 'mysql'],
  postgres: ['postgresql', 'rds', 'database'],
  'load balancer': ['alb', 'nlb', 'elb', 'lb', 'balancer'],
  cloudfront: ['cdn', 'content delivery', 'edge'],
  eks: ['kubernetes', 'k8s', 'container'],
  gke: ['kubernetes', 'k8s', 'container'],
  aks: ['kubernetes', 'k8s', 'container'],
  s3: ['storage', 'bucket', 'object store'],
  ec2: ['compute', 'virtual machine', 'vm', 'instance'],
  dynamodb: ['nosql', 'key-value', 'table'],
};

export interface SearchableService {
  id: string;
  displayName: string;
  description: string;
  category: string;
  provider: Provider;
  aliases?: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  services: SearchableService[];
  onSelectService: (service: SearchableService) => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  services,
  onSelectService,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Filter services
  const filtered = useCallback(() => {
    if (!query.trim()) return services;
    const q = query.toLowerCase();
    return services.filter((svc) => {
      if (svc.displayName.toLowerCase().includes(q)) return true;
      if (svc.description.toLowerCase().includes(q)) return true;
      if (svc.category.toLowerCase().includes(q)) return true;
      if (svc.provider.toLowerCase().includes(q)) return true;
      // Check aliases
      const allAliases = Object.entries(SERVICE_ALIASES);
      for (const [key, aliases] of allAliases) {
        if (key.includes(q) || aliases.some((a) => a.includes(q))) {
          if (
            svc.displayName.toLowerCase().includes(key) ||
            svc.id.toLowerCase().includes(key) ||
            aliases.some((a) => svc.displayName.toLowerCase().includes(a) || svc.id.toLowerCase().includes(a))
          ) {
            return true;
          }
        }
      }
      return false;
    });
  }, [query, services])();

  // Group by category
  const grouped = filtered.reduce<Record<string, SearchableService[]>>((acc, svc) => {
    if (!acc[svc.category]) acc[svc.category] = [];
    acc[svc.category].push(svc);
    return acc;
  }, {});

  // Flatten for index-based navigation
  const flatList = Object.values(grouped).flat();

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, flatList.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && flatList[selectedIndex]) {
      onSelectService(flatList[selectedIndex]);
      onClose();
    }
  };

  // Scroll selected into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${selectedIndex}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  if (!isOpen) return null;

  let flatIndex = 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-xl border shadow-2xl overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface-1)',
          borderColor: 'var(--border)',
        }}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search services... (e.g. postgres, lambda, load balancer)"
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          <button
            onClick={onClose}
            className="rounded p-1 transition"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            <X size={14} />
          </button>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[50vh] overflow-y-auto p-2">
          {Object.keys(grouped).length === 0 && (
            <div className="py-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              No services match "{query}"
            </div>
          )}
          {Object.entries(grouped).map(([category, items]) => {
            const CatIcon = CATEGORY_ICONS[category] || Server;
            return (
              <div key={category} className="mb-2">
                <div
                  className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <CatIcon size={10} />
                  {category.replace(/_/g, ' ')}
                  <span className="ml-auto">{items.length}</span>
                </div>
                {items.map((svc) => {
                  const idx = flatIndex++;
                  const isSelected = idx === selectedIndex;
                  const color = PROVIDER_COLOR[svc.provider] || '#888';
                  return (
                    <button
                      key={svc.id + '-' + svc.provider}
                      data-index={idx}
                      onClick={() => {
                        onSelectService(svc);
                        onClose();
                      }}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition"
                      style={{
                        backgroundColor: isSelected ? 'var(--bg-surface-2)' : 'transparent',
                        borderLeft: isSelected ? '2px solid var(--accent-primary)' : '2px solid transparent',
                      }}
                      onMouseEnter={() => setSelectedIndex(idx)}
                    >
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
                        style={{ backgroundColor: `${color}15` }}
                      >
                        <CatIcon size={16} style={{ color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                          {svc.displayName}
                        </div>
                        <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                          {svc.description}
                        </div>
                      </div>
                      <span
                        className="rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase shrink-0"
                        style={{ backgroundColor: `${color}15`, color }}
                      >
                        {svc.provider}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Footer hint */}
        <div
          className="flex items-center gap-4 px-4 py-2 text-[10px] border-t"
          style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
        >
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
