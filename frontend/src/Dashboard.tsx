import { useState, useEffect } from 'react';
import {
  Home, Folder, Layers, Copy, Star, BarChart3, GitBranch, DollarSign, Settings,
  Zap, Check, Sparkles, LayoutGrid, FileCode, Upload,
  Shield, User, Key, CreditCard, LogOut,
  ChevronDown, type LucideIcon,
} from 'lucide-react';
import type { Provider } from './api';

// Design tokens
const TOK = {
  bgPage: '#0B0C0F',
  surface1: '#141519',
  surface2: '#1C1E24',
  border: '#24262C',
  borderStrong: '#2F323A',
  textPrimary: '#F1F2F4',
  textSecondary: '#989BA4',
  textMuted: '#65676F',
  accentIndigo: '#6366F1',
  accentIndigoHover: '#4F46E5',
  accentIndigoBg: 'rgba(99,102,241,0.14)',
  statusGood: '#34D399',
  statusGoodBg: 'rgba(52,211,153,0.12)',
  warningAmber: '#F0A840',
  warningAmberBg: 'rgba(240,168,64,0.12)',
};

const PROVIDER_DATA: Record<string, { color: string; label: string; glyph: string }> = {
  aws: { color: '#FF9900', label: 'AWS', glyph: 'A' },
  azure: { color: '#0078D4', label: 'Azure', glyph: 'Az' },
  gcp: { color: '#4285F4', label: 'GCP', glyph: 'G' },
};

const NAV_ITEMS: { icon: LucideIcon; label: string; active?: boolean; disabled?: boolean }[] = [
  { icon: Home, label: 'Home', active: true },
  { icon: Folder, label: 'Projects', disabled: true },
  { icon: Layers, label: 'Architectures', disabled: true },
  { icon: Copy, label: 'Templates', disabled: true },
  { icon: Star, label: 'Reviews', disabled: true },
  { icon: BarChart3, label: 'Comparisons', disabled: true },
  { icon: GitBranch, label: 'Deployments', disabled: true },
  { icon: DollarSign, label: 'Cost Explorer', disabled: true },
  { icon: Settings, label: 'Settings', disabled: true },
];

const TEMPLATES = [
  { id: '3tier', label: '3 Tier Web App', icon: Layers, desc: 'Classic web + app + database', services: 5 },
  { id: 'microservices', label: 'Microservices', icon: Layers, desc: 'Container orchestration with API gateway', services: 8 },
  { id: 'saas', label: 'AI SaaS', icon: Sparkles, desc: 'AI inference + API + queue', services: 7 },
  { id: 'rag', label: 'RAG Stack', icon: Layers, desc: 'Vector DB + embeddings pipeline', services: 6 },
  { id: 'streaming', label: 'Streaming Platform', icon: Layers, desc: 'Video ingest + CDN + player', services: 9 },
  { id: 'healthcare', label: 'Healthcare Platform', icon: Shield, desc: 'HIPAA compliant architecture', services: 10 },
  { id: 'chat', label: 'Chat App', icon: Layers, desc: 'Real-time messaging + presence', services: 5 },
  { id: 'fintech', label: 'Fintech', icon: DollarSign, desc: 'Payment processing + ledger', services: 8 },
];

/* ---- props ---- */

interface DashboardProps {
  enabledProviders: Provider[];
  onToggleProvider: (provider: Provider) => void;
  onStartNew: (templateId?: string) => void;
  onImportTerraform: () => void;
  onUploadDiagram: () => void;
  onQuickStart?: (prompt: string) => void;
}

export default function Dashboard({
  enabledProviders,
  onToggleProvider,
  onStartNew,
  onImportTerraform,
  onUploadDiagram,
}: DashboardProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });

  useEffect(() => {
    if (toast.visible) {
      const timer = setTimeout(() => {
        setToast((prev) => ({ ...prev, visible: false }));
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.visible]);

  const triggerToast = (message: string) => {
    setToast({ message, visible: true });
  };

  /* ---- layout ---- */
  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: TOK.bgPage, color: TOK.textPrimary }}>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ===== LEFT SIDEBAR (240px) ===== */}
      <aside
        className={`${mobileOpen ? 'translate-x-0' : '-translate-x-full'} fixed z-40 lg:static lg:translate-x-0 flex h-full w-60 flex-col border-r transition-transform duration-200`}
        style={{ backgroundColor: TOK.bgPage, borderColor: TOK.border }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 p-4" style={{ borderBottom: `1px solid ${TOK.border}` }}>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: TOK.accentIndigoBg }}>
            <Zap size={18} className="text-[#6366F1]" />
          </div>
          <div>
            <div className="text-[15px] font-semibold" style={{ color: TOK.textPrimary }}>Axiom</div>
            <div className="text-[11px]" style={{ color: TOK.textMuted }}>AI Cloud Architect</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={() => {
                  if (item.disabled) {
                    triggerToast(`${item.label} space is coming soon!`);
                  }
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition"
                style={{
                  color: item.active ? TOK.accentIndigo : item.disabled ? TOK.textMuted : TOK.textSecondary,
                  backgroundColor: item.active ? TOK.accentIndigoBg : 'transparent',
                  cursor: 'pointer',
                }}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}

          {/* Providers */}
          <div className="mt-4 px-3">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: TOK.textMuted }}>
              Cloud Providers
            </div>
            {Object.entries(PROVIDER_DATA).map(([id, data]) => {
              const checked = enabledProviders.includes(id as Provider);
              return (
                <button
                  key={id}
                  onClick={() => onToggleProvider(id as Provider)}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-[13px] transition"
                  style={{ color: TOK.textSecondary }}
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
                      backgroundColor: checked ? TOK.statusGood : 'transparent',
                      border: checked ? 'none' : `1px solid ${TOK.textMuted}`,
                    }}
                  >
                    {checked && <Check size={12} className="text-white" />}
                  </div>
                </button>
              );
            })}
          </div>
        </nav>

        {/* User card */}
        <div className="relative">
          {profileOpen && (
            <div
              className="absolute bottom-16 left-4 z-50 w-52 rounded-xl border p-2 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-150"
              style={{ backgroundColor: TOK.surface2, borderColor: TOK.border }}
            >
              <div className="px-3 py-2 border-b mb-1" style={{ borderColor: TOK.border }}>
                <div className="text-[12px] font-semibold text-white">Alex</div>
                <div className="text-[10px]" style={{ color: TOK.textMuted }}>alex@axiom.design</div>
              </div>
              <button
                onClick={() => { setProfileOpen(false); triggerToast('Profile Settings is coming soon!'); }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] rounded-lg text-left transition hover:bg-white/5"
                style={{ color: TOK.textSecondary }}
              >
                <User size={14} />
                Profile Settings
              </button>
              <button
                onClick={() => { setProfileOpen(false); triggerToast('API Keys configuration is coming soon!'); }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] rounded-lg text-left transition hover:bg-white/5"
                style={{ color: TOK.textSecondary }}
              >
                <Key size={14} />
                API Keys
              </button>
              <button
                onClick={() => { setProfileOpen(false); triggerToast('Billing portal is coming soon!'); }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] rounded-lg text-left transition hover:bg-white/5"
                style={{ color: TOK.textSecondary }}
              >
                <CreditCard size={14} />
                Billing & Plans
              </button>
              <div className="h-px my-1" style={{ backgroundColor: TOK.border }} />
              <button
                onClick={() => { setProfileOpen(false); triggerToast('Log Out is coming soon!'); }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] rounded-lg text-left transition hover:bg-white/5 text-red-400 hover:text-red-300"
              >
                <LogOut size={14} />
                Log Out
              </button>
            </div>
          )}
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="w-full flex items-center gap-2.5 p-4 text-left border-t transition hover:bg-white/[0.02]"
            style={{ borderColor: TOK.border }}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-bold text-white" style={{ backgroundColor: TOK.accentIndigo }}>
              A
            </div>
            <div className="flex-1">
              <div className="text-[13px] font-medium" style={{ color: TOK.textPrimary }}>Alex</div>
              <div className="text-[11px]" style={{ color: TOK.textMuted }}>Pro Plan</div>
            </div>
            <ChevronDown size={14} style={{ color: TOK.textMuted, transform: profileOpen ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }} />
          </button>
        </div>
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <main className="flex-1 overflow-y-auto">
        {/* Mobile header */}
        <div className="flex items-center justify-between p-4 lg:hidden">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ backgroundColor: TOK.surface1 }}
          >
            <Layers size={20} style={{ color: TOK.textSecondary }} />
          </button>
          <div className="text-[15px] font-semibold" style={{ color: TOK.textPrimary }}>Axiom</div>
          <div className="w-8" />
        </div>

        <div className="p-6 lg:p-8 max-w-[1200px] mx-auto">
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h1 className="text-[28px] font-semibold mb-1" style={{ color: TOK.textPrimary }}>
                Welcome back, Alex 👋
              </h1>
              <p className="text-[15px]" style={{ color: TOK.textSecondary }}>
                Design, optimize and deploy cloud architectures with AI
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onImportTerraform}
                className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] transition"
                style={{ border: `1px solid ${TOK.border}`, backgroundColor: TOK.surface1, color: TOK.textSecondary }}
              >
                <FileCode size={14} />
                Import Architecture
              </button>
              <button
                onClick={() => onStartNew()}
                className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-medium text-white transition"
                style={{ backgroundColor: TOK.accentIndigo }}
              >
                <Sparkles size={14} />
                + New Architecture
              </button>
            </div>
          </div>

          {/* Start New Architecture — 4 cards */}
          <div className="mb-8">
            <h2 className="text-[15px] font-semibold mb-4" style={{ color: TOK.textPrimary }}>
              Start New Architecture
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Describe with AI */}
              <button
                onClick={() => onStartNew()}
                className="flex flex-col items-start rounded-xl p-5 text-left transition"
                style={{
                  border: `2px solid ${TOK.accentIndigo}`,
                  backgroundColor: TOK.surface1,
                }}
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: TOK.accentIndigoBg }}>
                  <Sparkles size={20} className="text-[#6366F1]" />
                </div>
                <div className="text-[15px] font-medium mb-1" style={{ color: TOK.textPrimary }}>Describe with AI</div>
                <div className="text-[13px]" style={{ color: TOK.textSecondary }}>
                  Describe your system in natural language and let AI build it for you
                </div>
              </button>

              {/* Blank Canvas */}
              <button
                onClick={() => onStartNew()}
                className="flex flex-col items-start rounded-xl border p-5 text-left transition"
                style={{ borderColor: TOK.border, backgroundColor: TOK.surface1 }}
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: TOK.surface2 }}>
                  <LayoutGrid size={20} style={{ color: TOK.textSecondary }} />
                </div>
                <div className="text-[15px] font-medium mb-1" style={{ color: TOK.textPrimary }}>Blank Canvas</div>
                <div className="text-[13px]" style={{ color: TOK.textSecondary }}>
                  Start from scratch with a blank architecture canvas
                </div>
              </button>

              {/* Import Terraform */}
              <button
                onClick={onImportTerraform}
                className="flex flex-col items-start rounded-xl border p-5 text-left transition"
                style={{ borderColor: TOK.border, backgroundColor: TOK.surface1 }}
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: TOK.surface2 }}>
                  <FileCode size={20} style={{ color: TOK.textSecondary }} />
                </div>
                <div className="text-[15px] font-medium mb-1" style={{ color: TOK.textPrimary }}>Import Terraform</div>
                <div className="text-[13px]" style={{ color: TOK.textSecondary }}>
                  Import and visualize your existing Terraform configuration
                </div>
              </button>

              {/* Upload Diagram */}
              <button
                onClick={onUploadDiagram}
                className="flex flex-col items-start rounded-xl border p-5 text-left transition"
                style={{ borderColor: TOK.border, backgroundColor: TOK.surface1 }}
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: TOK.surface2 }}>
                  <Upload size={20} style={{ color: TOK.textSecondary }} />
                </div>
                <div className="text-[15px] font-medium mb-1" style={{ color: TOK.textPrimary }}>Upload Diagram</div>
                <div className="text-[13px]" style={{ color: TOK.textSecondary }}>
                  Upload existing diagram and convert to editable
                </div>
              </button>
            </div>
          </div>

          {/* Recent Projects */}
          {/* Templates */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[15px] font-semibold" style={{ color: TOK.textPrimary }}>
                Templates
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {TEMPLATES.map((template) => {
                const Icon = template.icon;
                return (
                  <button
                    key={template.id}
                    onClick={() => onStartNew(template.id)}
                    className="flex flex-col items-start rounded-xl border p-5 text-left transition"
                    style={{ borderColor: TOK.border, backgroundColor: TOK.surface1 }}
                  >
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: TOK.surface2 }}>
                      <Icon size={20} style={{ color: TOK.textSecondary }} />
                    </div>
                    <div className="text-[15px] font-medium mb-1" style={{ color: TOK.textPrimary }}>
                      {template.label}
                    </div>
                    <div className="text-[13px] mb-2" style={{ color: TOK.textSecondary }}>
                      {template.desc}
                    </div>
                    <div className="text-[12px] mt-auto" style={{ color: TOK.textMuted }}>
                      {template.services} services
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Toast Notification */}
      {toast.visible && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300"
          style={{ backgroundColor: TOK.surface2, borderColor: TOK.border, color: TOK.textPrimary }}
        >
          <Sparkles size={16} className="text-[#6366F1]" />
          <span className="text-[13px] font-medium">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
