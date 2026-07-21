import { Server, Database, HardDrive, Zap, Globe, ArrowLeftRight } from 'lucide-react';

const PALETTE_ITEMS = [
  { category: 'compute',       icon: Server,         color: '#6366F1', bg: 'rgba(99,102,241,0.12)',   label: 'Compute' },
  { category: 'database',      icon: Database,       color: '#06B6D4', bg: 'rgba(6,182,212,0.12)',    label: 'Database' },
  { category: 'storage',       icon: HardDrive,      color: '#34D399', bg: 'rgba(52,211,153,0.12)',   label: 'Storage' },
  { category: 'serverless',    icon: Zap,            color: '#F59E0B', bg: 'rgba(245,158,11,0.12)',   label: 'Serverless' },
  { category: 'cdn',           icon: Globe,          color: '#EC4899', bg: 'rgba(236,72,153,0.12)',   label: 'CDN' },
  { category: 'load_balancer', icon: ArrowLeftRight, color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)',   label: 'Load Balancer' },
];

export default function NodePalette() {
  const onDragStart = (e: React.DragEvent, category: string) => {
    e.dataTransfer.setData('application/reactflow', category);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b" style={{ borderColor: '#262A38' }}>
        <div className="text-[11px] font-semibold tracking-wide" style={{ color: '#5F6480' }}>NODE PALETTE</div>
        <div className="text-[11px] mt-0.5" style={{ color: '#5F6480' }}>Drag nodes onto the canvas</div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {PALETTE_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.category}
              draggable
              onDragStart={(e) => onDragStart(e, item.category)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 cursor-grab active:cursor-grabbing transition-all duration-150 select-none"
              style={{ backgroundColor: item.bg }}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: `${item.color}18` }}>
                <Icon size={15} style={{ color: item.color }} />
              </div>
              <div>
                <div className="text-[12px] font-medium">{item.label}</div>
                <div className="text-[10px]" style={{ color: '#5F6480' }}>Drag to canvas</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}