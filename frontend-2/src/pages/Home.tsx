import { useState, useCallback } from 'react';
import { Zap, LayoutGrid, FileCode, Upload, Sparkles, Layers, Star, BarChart3, DollarSign, Settings, ChevronDown, TrendingUp, TrendingDown, Shield, Check, Folder, Copy, GitBranch, Home as HomeIcon, Monitor, MessageSquare } from 'lucide-react';
import { PROVIDER_INFO, PROJECTS, TEMPLATES, QUICK_STARTS } from '../data/mock';
import type { Provider } from '../types';

/* ─── Icon resolver ─── */
// ponytail: explicit map instead of `import * as Lucide` so tree-shaking keeps the
// bundle small — a wildcard import pulls the whole 770kb icon library.
const ICONS: Record<string, typeof Zap> = {
  Zap, Layers, GitBranch, Sparkles, Monitor, Shield, MessageSquare, DollarSign,
  TrendingDown, TrendingUp, LayoutGrid,
};
const Icon = ({ name, size = 20, className = '' }: { name: string; size?: number; className?: string }) => {
  const LucideIcon = ICONS[name] || LayoutGrid;
  return <LucideIcon size={size} className={className} />;
};

const NAV = [
  { icon: HomeIcon, label: 'Home',         active: true },
  { icon: Folder,  label: 'Projects',     disabled: true },
  { icon: Layers,  label: 'Architectures', disabled: true },
  { icon: Copy,    label: 'Templates',    disabled: true },
  { icon: Star,    label: 'Reviews',      disabled: true },
  { icon: BarChart3, label: 'Cost Explorer', disabled: true },
  { icon: GitBranch, label: 'Deployments', disabled: true },
  { icon: Settings, label: 'Settings',    disabled: true },
];

/* ─── Props ─── */
interface HomeProps {
  onStartNew: (templateId?: string) => void;
  onImportArchitecture: () => void;
  onUploadDiagram: () => void;
  onOpenCanvas: () => void;
}

export default function Home({ onStartNew, onImportArchitecture, onUploadDiagram, onOpenCanvas }: HomeProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [enabledProviders] = useState<Provider[]>(['aws', 'azure', 'gcp']);

  return (
    <div className="flex h-screen overflow-hidden bg-[#0E0F14] text-[#ECEDF2]">
      {/* Mobile overlay */}
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)} />}

      {/* ─── Sidebar ─── */}
      <aside
        className={`${mobileOpen ? 'translate-x-0' : '-translate-x-full'} fixed z-40 lg:static lg:translate-x-0 flex h-full w-60 flex-col border-r transition-transform duration-200`}
        style={{ borderColor: '#262A38', backgroundColor: '#0E0F14' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 h-14 border-b" style={{ borderColor: '#262A38' }}>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: 'linear-gradient(135deg, rgba(232,168,56,0.15), rgba(217,119,6,0.1))' }}>
            <Zap size={18} className="text-[#E8A838]" />
          </div>
          <div>
            <div className="text-[15px] font-semibold font-['DM_Sans'] tracking-tight">ArchForge</div>
            <div className="text-[10px] font-medium tracking-wide uppercase" style={{ color: '#5F6480' }}>Cloud Architect</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {NAV.map((item) => {
            const IconEl = item.icon;
            const active = item.active;
            return (
              <button
                key={item.label}
                disabled={item.disabled}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition duration-150"
                style={{
                  color: active ? '#E8A838' : item.disabled ? '#5F6480' : '#979BB0',
                  backgroundColor: active ? 'rgba(232,168,56,0.1)' : 'transparent',
                  cursor: item.disabled ? 'default' : 'pointer',
                }}
              >
                <IconEl size={16} />
                {item.label}
              </button>
            );
          })}

          {/* Providers */}
          <div className="mt-6 px-3">
            <div className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.12em]" style={{ color: '#5F6480' }}>Active Providers</div>
            {Object.entries(PROVIDER_INFO).map(([id, data]) => {
              const checked = enabledProviders.includes(id as Provider);
              return (
                <button
                  key={id}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-[13px] transition"
                  style={{ color: '#979BB0' }}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="flex h-4 w-4 items-center justify-center rounded text-[9px] font-bold text-white"
                      style={{ backgroundColor: data.color }}
                    >
                      {data.glyph}
                    </div>
                    <span>{data.label}</span>
                  </div>
                  <div
                    className="flex h-4 w-4 items-center justify-center rounded transition"
                    style={{
                      backgroundColor: checked ? '#34D399' : 'transparent',
                      border: checked ? 'none' : '1px solid #5F6480',
                    }}
                  >
                    {checked && <Check size={12} className="text-white" />}
                  </div>
                </button>
              );
            })}
          </div>
        </nav>

        {/* User */}
        <div className="flex items-center gap-2.5 px-4 h-14 border-t" style={{ borderColor: '#262A38' }}>
          <div className="flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-bold text-white" style={{ background: 'linear-gradient(135deg, #D97706, #E8A838)' }}>
            A
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-medium truncate">Alex</div>
            <div className="text-[10px] font-medium tracking-wide uppercase" style={{ color: '#5F6480' }}>Pro Plan</div>
          </div>
          <ChevronDown size={14} style={{ color: '#5F6480' }} />
        </div>
      </aside>

      {/* ─── Main ─── */}
      <main className="flex-1 overflow-y-auto">
        {/* Mobile header */}
        <div className="flex items-center justify-between px-4 h-14 lg:hidden border-b" style={{ borderColor: '#262A38' }}>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#15171F]">
            <Layers size={18} className="text-[#979BB0]" />
          </button>
          <span className="text-[15px] font-semibold font-['DM_Sans']">ArchForge</span>
          <div className="w-8" />
        </div>

        <div className="p-6 lg:p-8 max-w-[1280px] mx-auto">
          {/* ── Welcome ── */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h1 className="text-[28px] font-semibold font-['DM_Sans'] tracking-tight mb-1">
                Welcome back, Alex
              </h1>
              <p className="text-[15px]" style={{ color: '#979BB0' }}>
                Design, analyze, and deploy cloud architectures — powered by AI.
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={onImportArchitecture} className="btn-secondary">
                <FileCode size={14} />
                Import
              </button>
              <button onClick={onOpenCanvas} className="btn-primary">
                <Sparkles size={14} />
                New Architecture
              </button>
            </div>
          </div>

          {/* ── Quick Entry Cards ── */}
          <div className="mb-8">
            <h2 className="text-[13px] font-semibold mb-3.5 tracking-wide" style={{ color: '#5F6480' }}>GET STARTED</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <button onClick={onOpenCanvas} className="card-base p-5 text-left relative overflow-hidden group">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: 'linear-gradient(135deg, rgba(232,168,56,0.08), transparent 60%)' }} />
                <div className="relative">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: 'rgba(232,168,56,0.12)' }}>
                    <Sparkles size={18} className="text-[#E8A838]" />
                  </div>
                  <div className="text-[14px] font-medium mb-1">Describe with AI</div>
                  <div className="text-[12px] leading-relaxed" style={{ color: '#979BB0' }}>
                    Describe your system in natural language — let AI build it
                  </div>
                </div>
              </button>
              <button onClick={onOpenCanvas} className="card-base p-5 text-left relative overflow-hidden group">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.08), transparent 60%)' }} />
                <div className="relative">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: 'rgba(99,102,241,0.12)' }}>
                    <LayoutGrid size={18} className="text-[#6366F1]" />
                  </div>
                  <div className="text-[14px] font-medium mb-1">Blank Canvas</div>
                  <div className="text-[12px] leading-relaxed" style={{ color: '#979BB0' }}>
                    Start from scratch with a blank architecture canvas
                  </div>
                </div>
              </button>
              <button onClick={onImportArchitecture} className="card-base p-5 text-left relative overflow-hidden group">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: 'linear-gradient(135deg, rgba(52,211,153,0.08), transparent 60%)' }} />
                <div className="relative">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: 'rgba(52,211,153,0.12)' }}>
                    <FileCode size={18} className="text-[#34D399]" />
                  </div>
                  <div className="text-[14px] font-medium mb-1">Import Terraform</div>
                  <div className="text-[12px] leading-relaxed" style={{ color: '#979BB0' }}>
                    Import and visualize existing Terraform configs
                  </div>
                </div>
              </button>
              <button onClick={onUploadDiagram} className="card-base p-5 text-left relative overflow-hidden group">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: 'linear-gradient(135deg, rgba(236,72,153,0.08), transparent 60%)' }} />
                <div className="relative">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: 'rgba(236,72,153,0.12)' }}>
                    <Upload size={18} className="text-[#EC4899]" />
                  </div>
                  <div className="text-[14px] font-medium mb-1">Upload Diagram</div>
                  <div className="text-[12px] leading-relaxed" style={{ color: '#979BB0' }}>
                    Convert existing diagrams to editable architectures
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* ── Recent Projects ── */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-[13px] font-semibold tracking-wide" style={{ color: '#5F6480' }}>RECENT PROJECTS</h2>
              <button className="text-[12px] font-medium transition" style={{ color: '#E8A838' }}>View all</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {PROJECTS.map((p) => (
                <button key={p.id} onClick={onOpenCanvas} className="card-base p-4 text-left group">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-[14px] font-medium group-hover:text-[#E8A838] transition-colors">{p.name}</div>
                    <div className="flex -space-x-1">
                      {p.providers.map((pr) => (
                        <div key={pr} className="h-3.5 w-3.5 rounded-full border-2 border-[#0E0F14]" style={{ backgroundColor: PROVIDER_INFO[pr]?.color }} />
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mb-2">
                    {p.providers.map((pr) => (
                      <span key={pr} className="chip-provider" style={{ backgroundColor: `${PROVIDER_INFO[pr]?.color}15`, color: PROVIDER_INFO[pr]?.color }}>
                        {PROVIDER_INFO[pr]?.label}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[12px]" style={{ color: '#979BB0' }}>{p.nodes} nodes · ${p.cost}/mo</span>
                    <span className="text-[11px]" style={{ color: '#5F6480' }}>{p.updated}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* ── Templates ── */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-[13px] font-semibold tracking-wide" style={{ color: '#5F6480' }}>START FROM A TEMPLATE</h2>
              <button className="text-[12px] font-medium transition" style={{ color: '#E8A838' }}>Browse all</button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {TEMPLATES.map((t) => (
                <button key={t.id} onClick={() => onStartNew(t.id)} className="card-base p-4 text-left group">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: 'rgba(232,168,56,0.08)' }}>
                    <Icon name={t.icon} size={16} className="text-[#E8A838]" />
                  </div>
                  <div className="text-[13px] font-medium mb-0.5 group-hover:text-[#E8A838] transition-colors">{t.label}</div>
                  <div className="text-[11px] leading-relaxed mb-2" style={{ color: '#979BB0' }}>{t.desc}</div>
                  <div className="text-[10px]" style={{ color: '#5F6480' }}>{t.services} services</div>
                </button>
              ))}
            </div>
          </div>

          {/* ── Quick Actions ── */}
          <div>
            <h2 className="text-[13px] font-semibold mb-3.5 tracking-wide" style={{ color: '#5F6480' }}>QUICK ACTIONS</h2>
            <div className="flex flex-wrap gap-2">
              {QUICK_STARTS.map((qs) => (
                <button
                  key={qs.label}
                  onClick={onOpenCanvas}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition duration-150"
                  style={{ borderColor: '#262A38', backgroundColor: '#15171F', color: '#979BB0' }}
                >
                  <Icon name={qs.icon} size={13} />
                  {qs.label}
                </button>
              ))}
            </div>
          </div>

          {/* ── Footer ── */}
          <div className="mt-12 pt-6 border-t text-center text-[11px]" style={{ borderColor: '#262A38', color: '#5F6480' }}>
            ArchForge Cloud Architect · Built with precision
          </div>
        </div>
      </main>
    </div>
  );
}