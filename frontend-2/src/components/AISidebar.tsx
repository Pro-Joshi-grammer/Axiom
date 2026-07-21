import { Sparkles, Lightbulb, AlertTriangle, TrendingUp, Shield } from 'lucide-react';

const TIPS = [
  { icon: Lightbulb, text: 'Add a load balancer for high availability', color: '#E8A838' },
  { icon: TrendingUp, text: 'Enable auto-scaling to handle traffic spikes', color: '#34D399' },
  { icon: Shield, text: 'Deploy across multiple availability zones', color: '#6366F1' },
];

export default function AISidebar({ health, onReviewClick }: { health: number; onReviewClick: () => void }) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b" style={{ borderColor: '#262A38' }}>
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-[#E8A838]" />
          <span className="text-[12px] font-semibold font-['DM_Sans']">AI Architect</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Health */}
        <div className="rounded-lg p-3" style={{ backgroundColor: '#15171F', border: '1px solid #262A38' }}>
          <div className="text-[10px] font-semibold tracking-wide mb-2" style={{ color: '#5F6480' }}>ARCHITECTURE HEALTH</div>
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              <svg width="48" height="48" viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="20" fill="none" stroke="#262A38" strokeWidth="4" />
                <circle cx="24" cy="24" r="20" fill="none" stroke="#34D399" strokeWidth="4"
                  strokeDasharray={`${2 * Math.PI * 20 * health / 100} ${2 * Math.PI * 20 * (100 - health) / 100}`}
                  strokeLinecap="round" transform="rotate(-90 24 24)" />
              </svg>
              <span className="absolute text-[12px] font-bold font-['DM_Sans']" style={{ color: '#34D399' }}>{health}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[12px] font-medium">Good</div>
              <div className="text-[10px]" style={{ color: '#979BB0' }}>2 areas to improve</div>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div>
          <div className="text-[10px] font-semibold tracking-wide mb-2" style={{ color: '#5F6480' }}>SUGGESTIONS</div>
          <div className="space-y-2">
            {TIPS.map((tip, i) => {
              const Icon = tip.icon;
              return (
                <div key={i} className="flex items-start gap-2.5 rounded-lg p-2.5 transition hover:bg-[#1D202B]">
                  <Icon size={14} style={{ color: tip.color, marginTop: 1, flexShrink: 0 }} />
                  <span className="text-[11px] leading-relaxed" style={{ color: '#979BB0' }}>{tip.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Review CTA */}
        <button onClick={onReviewClick} className="w-full rounded-lg py-2.5 text-[12px] font-medium transition flex items-center justify-center gap-2" style={{ border: '1px solid #E8A838', color: '#E8A838' }}>
          <AlertTriangle size={13} />
          Run Architecture Review
        </button>
      </div>
    </div>
  );
}