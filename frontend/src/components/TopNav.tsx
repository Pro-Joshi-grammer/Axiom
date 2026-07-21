import { useState } from 'react';
import { useGraphStore } from '../graphStore';
import { useWorkspaceLayout } from '../stores/useWorkspaceLayout';
import {
  Undo2,
  Redo2,
  Share2,
  Download,
  Sparkles,
  Zap,
  ChevronDown,
  GitBranch,
  DollarSign,
  Rocket,
  BarChart3,
} from 'lucide-react';

interface TopNavProps {
  projectName: string;
  onProjectNameChange: (name: string) => void;
  onReviewClick: () => void;
  onShareClick: () => void;
  onExportClick: () => void;
  onGenerateTerraformClick: () => void;
  onDeployClick?: () => void;
  onCompareClick?: () => void;
  savedAt: Date | null;
  monthlyCost: number;
  hourlyCost: number;
  health: number;
}

function formatSavedAt(savedAt: Date | null): string {
  if (!savedAt) return 'Unsaved';
  const diff = Math.floor((Date.now() - savedAt.getTime()) / 60000);
  if (diff < 1) return 'Saved just now';
  return `Saved ${diff}m ago`;
}


export default function TopNav({
  projectName,
  onProjectNameChange,
  onReviewClick,
  onShareClick,
  onExportClick,
  onGenerateTerraformClick,
  onDeployClick,
  onCompareClick,
  savedAt,
  monthlyCost,
  hourlyCost,
  health,
}: TopNavProps) {
  const { undo, redo } = useGraphStore();
  void health; // Kept in props for interface consistency; health displayed in BottomStatus only
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(projectName);
  const { activePanel, openAiAssistant, closeAiAssistant } = useWorkspaceLayout();

  const handleBlur = () => {
    setIsEditing(false);
    if (editName.trim() && editName !== projectName) {
      onProjectNameChange(editName.trim());
    } else {
      setEditName(projectName);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditName(projectName);
    }
  };

  return (
    <div
      className="shrink-0 z-20 flex h-11 items-center border-b px-3"
      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface-1)' }}
    >
      {/* Left: Brand + Project */}
      <div className="flex items-center gap-3 shrink-0">
        <div
          className="flex h-6 w-6 items-center justify-center rounded"
          style={{ backgroundColor: 'var(--accent-primary-bg)' }}
        >
          <Zap size={14} style={{ color: 'var(--accent-primary)' }} />
        </div>
        <div className="flex items-center gap-1.5">
          {isEditing ? (
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              autoFocus
              className="text-xs font-semibold rounded px-1 py-0.5 outline-none"
              style={{ color: 'var(--text-primary)', backgroundColor: 'var(--bg-page)', border: '1px solid var(--border)' }}
            />
          ) : (
            <span
              className="text-xs font-semibold cursor-pointer hover:underline"
              style={{ color: 'var(--text-primary)' }}
              onClick={() => setIsEditing(true)}
              title="Click to edit project name"
            >
              {projectName}
            </span>
          )}
          <span
            className="rounded px-1.5 py-0.5 text-[9px] font-medium uppercase"
            style={{ backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-muted)' }}
          >
            Draft
          </span>
          <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
            {formatSavedAt(savedAt)}
          </span>
          <ChevronDown size={10} style={{ color: 'var(--text-muted)' }} />
        </div>
      </div>

      {/* Center: Actions */}
      <div className="flex flex-1 items-center justify-center gap-1">
        <button
          onClick={undo}
          className="rounded px-2 py-1.5 transition"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          title="Undo"
        >
          <Undo2 size={15} />
        </button>
        <button
          onClick={redo}
          className="rounded px-2 py-1.5 transition"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          title="Redo"
        >
          <Redo2 size={15} />
        </button>
        <div className="mx-1 h-4 w-px" style={{ backgroundColor: 'var(--border)' }} />
        <button
          onClick={onShareClick}
          className="flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[11px] transition"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          <Share2 size={14} />
          Share
        </button>
        <button
          onClick={onExportClick}
          className="flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[11px] transition"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          <Download size={14} />
          Export
        </button>
        <button
          onClick={onReviewClick}
          className="flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[11px] transition"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          <Sparkles size={14} />
          Review Architecture
        </button>
        <button
          onClick={onCompareClick}
          className="flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[11px] transition"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          <BarChart3 size={14} />
          Compare Cloud
        </button>
      </div>

      {/* Right: Actions & Stats */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onGenerateTerraformClick}
          className="flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[11px] font-medium transition"
          style={{ color: 'var(--text-secondary)', backgroundColor: 'var(--bg-surface-2)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent-primary-bg)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
        >
          <GitBranch size={14} />
          Terraform
        </button>

        <button
          onClick={onDeployClick}
          className="flex items-center gap-1.5 rounded px-3 py-1.5 text-[11px] font-medium text-white transition"
          style={{ backgroundColor: 'var(--accent-primary)', height: 38, borderRadius: 9999, padding: '0 18px' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent-primary-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent-primary)')}
        >
          <Rocket size={14} />
          Deploy
        </button>

        <div className="h-5 w-px" style={{ backgroundColor: 'var(--border)' }} />

        {/* Cost */}
        <div className="flex items-center gap-1.5">
          <DollarSign size={11} style={{ color: 'var(--text-secondary)' }} />
          <div>
            <div className="text-[10px] font-bold" style={{ color: 'var(--text-primary)' }}>
              ${monthlyCost.toFixed(0)}/mo
            </div>
            <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>
              ${hourlyCost.toFixed(3)}/hr
            </div>
          </div>
        </div>

        <div className="h-5 w-px" style={{ backgroundColor: 'var(--border)' }} />

        {/* AI Copilot */}
        <button
          onClick={() => {
            if (activePanel === 'ai') {
              closeAiAssistant();
            } else {
              // Deselect node first as requested
              useGraphStore.getState().setSelectedNodeId(null);
              openAiAssistant();
            }
          }}
          className="ai-glow-btn"
        >
          <span>✦</span>
          <span>AI Copilot</span>
        </button>
      </div>
    </div>
  );
}
