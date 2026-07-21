import { Sparkles, LayoutTemplate, MousePointerClick, ArrowDown } from 'lucide-react';

interface EmptyCanvasProps {
  onGeneratePrompt: (prompt: string) => void;
}

const QUICK_PROMPTS = [
  'Build an ecommerce platform with 3-tier architecture',
  'Design a microservices stack with API gateway and containers',
  'Create a serverless AI SaaS with auto-scaling',
  'Build a RAG stack with vector DB and embeddings',
];

export default function EmptyCanvas({ onGeneratePrompt }: EmptyCanvasProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center">
      <div className="pointer-events-auto flex flex-col items-center gap-5">
        {/* AI Prompt Box */}
        <div className="w-[480px] rounded-xl border p-5 shadow-2xl" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface-1)' }}>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded" style={{ backgroundColor: 'var(--accent-primary-bg)' }}>
              <Sparkles size={14} style={{ color: 'var(--accent-primary)' }} />
            </div>
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Describe Your System</div>
          </div>

          <div className="mb-3 flex flex-col gap-1.5">
            {QUICK_PROMPTS.map((p, i) => (
              <button
                key={i}
                onClick={() => onGeneratePrompt(p)}
                className="rounded-md border px-3 py-2 text-left text-[11px] transition"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-muted)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-strong)';
                  e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.backgroundColor = 'var(--bg-page)';
                  e.currentTarget.style.color = 'var(--text-muted)';
                }}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Or describe your architecture in your own words..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const val = (e.target as HTMLInputElement).value;
                  if (val.trim()) onGeneratePrompt(val);
                }
              }}
              className="w-full rounded-lg border px-3 py-2.5 text-xs outline-none"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg-page)',
                color: 'var(--text-primary)',
              }}
            />
            <Sparkles size={12} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--accent-primary)' }} />
          </div>
        </div>

        {/* OR */}
        <div className="flex items-center gap-3">
          <div className="h-px w-16" style={{ backgroundColor: 'var(--border)' }} />
          <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>or</span>
          <div className="h-px w-16" style={{ backgroundColor: 'var(--border)' }} />
        </div>

        {/* Drag hint */}
        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <LayoutTemplate size={14} />
          <span>Drag components from the left sidebar</span>
          <ArrowDown size={10} style={{ color: 'var(--text-muted)' }} />
        </div>

        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <MousePointerClick size={14} />
          <span>Right-click nodes for settings</span>
        </div>
      </div>
    </div>
  );
}
