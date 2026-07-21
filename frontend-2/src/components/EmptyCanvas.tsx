import { FileText, MessageSquare, Zap } from 'lucide-react';

const ACTIONS = [
  { icon: FileText, label: 'Describe', desc: 'Generate architecture from text' },
  { icon: Zap, label: 'Optimize', desc: 'AI-powered cost optimization' },
  { icon: MessageSquare, label: 'Explain', desc: 'Explain this architecture' },
];

export default function EmptyCanvas() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
      <div className="text-center max-w-md pointer-events-auto">
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(232,168,56,0.1)', border: '1px solid rgba(232,168,56,0.2)' }}>
          <Zap size={28} className="text-[#E8A838]" />
        </div>
        <h3 className="text-[18px] font-semibold font-['DM_Sans'] mb-2">Empty Canvas</h3>
        <p className="text-[13px] mb-6 leading-relaxed" style={{ color: '#979BB0' }}>
          Drag nodes from the palette or describe your architecture in natural language.
        </p>
        <div className="flex flex-col gap-2">
          {ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-left transition pointer-events-auto"
                style={{ backgroundColor: '#15171F', border: '1px solid #262A38' }}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: 'rgba(232,168,56,0.1)' }}>
                  <Icon size={15} className="text-[#E8A838]" />
                </div>
                <div>
                  <div className="text-[13px] font-medium">{action.label}</div>
                  <div className="text-[11px]" style={{ color: '#5F6480' }}>{action.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}