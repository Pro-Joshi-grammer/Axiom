import { DollarSign, Activity, AlertTriangle, MapPin } from 'lucide-react';

interface BottomStatusProps {
  monthlyCost: number;
  hourlyCost: number;
  health: number;
  warnings: number;
  selectedRegion: string;
}

export default function BottomStatus({
  monthlyCost,
  hourlyCost,
  health,
  warnings,
  selectedRegion,
}: BottomStatusProps) {
  const healthColor =
    health >= 80 ? 'var(--status-good)' : health >= 60 ? 'var(--status-warning)' : 'var(--status-danger)';

  return (
    <div
      className="shrink-0 flex items-center flex-wrap border-t px-3 py-1.5"
      style={{
        borderColor: 'var(--border)',
        backgroundColor: 'var(--bg-surface-1)',
        minHeight: 32,
        gap: '0px 12px',
      }}
    >
      {/* Monthly Cost */}
      <div className="flex items-center gap-1">
        <DollarSign size={10} style={{ color: 'var(--text-muted)' }} />
        <span className="text-[10px] font-semibold" style={{ color: 'var(--text-primary)' }}>
          ${monthlyCost.toFixed(0)}
        </span>
        <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>/mo</span>
      </div>

      <div className="h-3 w-px" style={{ backgroundColor: 'var(--border)' }} />

      {/* Hourly Cost */}
      <div className="flex items-center gap-1">
        <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
          ${hourlyCost.toFixed(3)}
        </span>
        <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>/hr</span>
      </div>

      <div className="h-3 w-px" style={{ backgroundColor: 'var(--border)' }} />

      {/* Health */}
      <div className="flex items-center gap-1">
        <Activity size={10} style={{ color: healthColor }} />
        <span className="text-[10px] font-semibold" style={{ color: healthColor }}>
          {health}
        </span>
        <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>Health</span>
      </div>

      {/* Warnings */}
      {warnings > 0 && (
        <>
          <div className="h-3 w-px" style={{ backgroundColor: 'var(--border)' }} />
          <div className="flex items-center gap-1">
            <AlertTriangle size={10} style={{ color: 'var(--status-warning)' }} />
            <span className="text-[10px]" style={{ color: 'var(--status-warning)' }}>
              {warnings}
            </span>
            <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>
              {warnings === 1 ? 'Warning' : 'Warnings'}
            </span>
          </div>
        </>
      )}

      <div className="h-3 w-px" style={{ backgroundColor: 'var(--border)' }} />

      {/* Region */}
      <div className="flex items-center gap-1">
        <MapPin size={10} style={{ color: 'var(--text-muted)' }} />
        <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
          {selectedRegion}
        </span>
      </div>
    </div>
  );
}
