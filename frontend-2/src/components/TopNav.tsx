import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Share2, Download, FileCode, Play, ChevronLeft, AlertTriangle } from 'lucide-react';
import { PROVIDER_INFO } from '../data/mock';
import type { Provider } from '../types';

interface TopNavProps {
  projectName: string;
  onProjectNameChange: (name: string) => void;
  onReviewClick: () => void;
  onCompareClick: () => void;
  onShareClick: () => void;
  onExportClick: () => void;
  savedAt: Date;
  monthlyCost: number;
  health: number;
  warnings: number;
  onBack?: () => void;
}

export default function TopNav({
  projectName, onProjectNameChange, onReviewClick, onCompareClick,
  onShareClick, onExportClick, savedAt, monthlyCost, health, warnings, onBack,
}: TopNavProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(projectName);
  const inputRef = useRef<HTMLInputElement>(null);
  const [showActions, setShowActions] = useState(false);

  useEffect(() => { if (editing) inputRef.current?.focus(); }, [editing]);

  const handleSave = () => {
    onProjectNameChange(name);
    setEditing(false);
  };

  return (
    <nav className="flex items-center h-12 px-4 border-b shrink-0 gap-3" style={{ backgroundColor: '#0E0F14', borderColor: '#262A38' }}>
      {/* Back */}
      {onBack && (
        <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-[#1D202B] transition-colors" style={{ color: '#979BB0' }}>
          <ChevronLeft size={16} />
        </button>
      )}

      {/* Logo */}
      <div className="flex items-center gap-2 mr-1">
        <div className="flex h-6 w-6 items-center justify-center rounded-md" style={{ background: 'linear-gradient(135deg, rgba(232,168,56,0.15), rgba(217,119,6,0.1))' }}>
          <span className="text-[10px] font-bold text-[#E8A838]">A</span>
        </div>
        <span className="text-[12px] font-semibold font-['DM_Sans'] hidden sm:inline">ArchForge</span>
      </div>

      <div className="w-px h-5" style={{ backgroundColor: '#262A38' }} />

      {/* Project name */}
      {editing ? (
        <input
          ref={inputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={handleSave}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          className="bg-transparent text-[13px] font-medium px-1.5 py-0.5 rounded border outline-none w-48"
          style={{ borderColor: '#E8A838', color: '#ECEDF2' }}
        />
      ) : (
        <button onClick={() => setEditing(true)} className="text-[13px] font-medium px-1.5 py-0.5 rounded hover:bg-[#15171F] transition-colors truncate max-w-[200px]">
          {projectName}
        </button>
      )}

      <div className="flex-1" />

      {/* Stats */}
      <div className="hidden md:flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: warnings > 0 ? '#F59E0B' : '#34D399' }} />
          <span className="text-[11px]" style={{ color: '#979BB0' }}>{health}% health</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px]" style={{ color: '#34D399' }}>${monthlyCost}<span className="text-[#5F6480]">/mo</span></span>
        </div>
      </div>

      <div className="w-px h-5" style={{ backgroundColor: '#262A38' }} />

      {/* Actions */}
      <div className="relative">
        <button
          onClick={() => setShowActions(!showActions)}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition"
          style={{ backgroundColor: '#15171F', border: '1px solid #262A38', color: '#979BB0' }}
        >
          Actions <ChevronDown size={12} />
        </button>
        {showActions && (
          <div className="absolute right-0 top-full mt-1 w-44 rounded-xl py-1.5 shadow-xl z-50" style={{ backgroundColor: '#15171F', border: '1px solid #262A38' }}>
            {[
              { icon: Share2, label: 'Share', onClick: onShareClick },
              { icon: Download, label: 'Export JSON', onClick: onExportClick },
              { icon: FileCode, label: 'Generate TF', onClick: () => {} },
              { type: 'sep' },
              { icon: AlertTriangle, label: 'Review', onClick: onReviewClick },
            ].map((item: any, i) =>
              item.type === 'sep' ? (
                <div key={i} className="my-1 mx-3 h-px" style={{ backgroundColor: '#262A38' }} />
              ) : (
                <button key={item.label} onClick={() => { item.onClick(); setShowActions(false); }} className="flex items-center gap-2.5 w-full px-3 py-1.5 text-[12px] transition hover:bg-[#1D202B]" style={{ color: '#979BB0' }}>
                  <item.icon size={13} />
                  {item.label}
                </button>
              )
            )}
          </div>
        )}
      </div>
    </nav>
  );
}