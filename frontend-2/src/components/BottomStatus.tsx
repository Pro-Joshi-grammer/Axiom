import { ArrowLeft, ArrowRight, Download, Play } from 'lucide-react';

export default function BottomStatus({ onReviewClick }: { onReviewClick: () => void }) {
  return (
    <div className="flex items-center justify-between h-10 px-4 border-t shrink-0" style={{ backgroundColor: '#0E0F14', borderColor: '#262A38' }}>
      <div className="flex items-center gap-2">
        <span className="text-[10px]" style={{ color: '#5F6480' }}>
          Ctrl+S · Save &nbsp;·&nbsp; Ctrl+Z · Undo
        </span>
      </div>
      <div className="flex items-center gap-1">
        <button className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] transition hover:bg-[#1D202B]" style={{ color: '#979BB0' }}>
          <Download size={12} />
          Export
        </button>
        <button onClick={onReviewClick} className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium text-white transition" style={{ background: 'linear-gradient(135deg, #D97706, #E8A838)' }}>
          <Play size={12} />
          Review
        </button>
      </div>
    </div>
  );
}