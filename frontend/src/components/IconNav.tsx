import { useRef, useEffect } from 'react';
import {
  Server,
  Database,
  HardDrive,
  Wifi,
  Shield,
  Activity,
  LayoutTemplate,
  Search,
  type LucideIcon,
} from 'lucide-react';
import { useWorkspaceLayout } from '../stores/useWorkspaceLayout';

export interface NavCategory {
  id: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_CATEGORIES: NavCategory[] = [
  { id: 'compute', label: 'Compute', icon: Server },
  { id: 'database', label: 'Database', icon: Database },
  { id: 'storage', label: 'Storage', icon: HardDrive },
  { id: 'networking', label: 'Networking', icon: Wifi },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'monitoring', label: 'Monitoring', icon: Activity },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
];

interface IconNavProps {
  onCategorySelect: (categoryId: string) => void;
  onSearchClick: () => void;
  flyoutContent?: React.ReactNode;
}

export default function IconNav({
  onCategorySelect,
  onSearchClick,
  flyoutContent,
}: IconNavProps) {
  const { leftNavExpandedCategory, setLeftNavCategory } = useWorkspaceLayout();
  const flyoutRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);

  // Close flyout on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        leftNavExpandedCategory &&
        flyoutRef.current &&
        !flyoutRef.current.contains(e.target as Node) &&
        navRef.current &&
        !navRef.current.contains(e.target as Node)
      ) {
        setLeftNavCategory(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [leftNavExpandedCategory, setLeftNavCategory]);

  const handleCategoryClick = (id: string) => {
    if (leftNavExpandedCategory === id) {
      setLeftNavCategory(null);
    } else {
      setLeftNavCategory(id);
      onCategorySelect(id);
    }
  };

  return (
    <>
      {/* Icon rail */}
      <div
        ref={navRef}
        className="shrink-0 flex flex-col items-center py-2 gap-1 border-r"
        style={{
          width: 56,
          backgroundColor: 'var(--bg-surface-1)',
          borderColor: 'var(--border)',
        }}
      >
        {/* Search icon */}
        <button
          onClick={onSearchClick}
          className="flex items-center justify-center w-10 h-10 rounded-lg transition"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)';
            e.currentTarget.style.color = 'var(--text-primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--text-muted)';
          }}
          title="Search services (⌘K)"
        >
          <Search size={18} />
        </button>

        <div className="h-px w-6 my-1" style={{ backgroundColor: 'var(--border)' }} />

        {/* Category icons */}
        {NAV_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = leftNavExpandedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => handleCategoryClick(cat.id)}
              className="flex items-center justify-center w-10 h-10 rounded-lg transition relative"
              style={{
                backgroundColor: isActive ? 'var(--accent-primary-bg)' : 'transparent',
                color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--text-muted)';
                }
              }}
              title={cat.label}
            >
              <Icon size={18} />
              {isActive && (
                <div
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                />
              )}
            </button>
          );
        })}

        {/* Spacer */}
        <div className="flex-1" />
      </div>

      {/* Flyout popover */}
      {leftNavExpandedCategory && flyoutContent && (
        <div
          ref={flyoutRef}
          className="shrink-0 flex flex-col border-r overflow-hidden"
          style={{
            width: 260,
            backgroundColor: 'var(--bg-surface-1)',
            borderColor: 'var(--border)',
          }}
        >
          {flyoutContent}
        </div>
      )}
    </>
  );
}
