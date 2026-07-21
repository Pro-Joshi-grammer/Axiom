import { Plus, Minus, Maximize, Lock, Unlock, Trash2 } from 'lucide-react';
import { useGraphStore } from '../graphStore';
import { useReactFlow } from '@xyflow/react';
import { useWorkspaceLayout } from '../stores/useWorkspaceLayout';

export default function Toolbar() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const { isLocked, toggleLock, selectedNodeId, deselectNode } = useWorkspaceLayout();

  const handleDelete = () => {
    if (selectedNodeId) {
      useGraphStore.getState().removeNode(selectedNodeId);
      deselectNode();
    }
  };

  return (
    <div
      className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 shadow-xl"
      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface-1)' }}
    >
      {/* Zoom In */}
      <button
        onClick={() => zoomIn()}
        className="flex items-center justify-center rounded-full p-1.5 transition text-[11px]"
        style={{ color: 'var(--text-secondary)' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        title="Zoom In"
      >
        <Plus size={13} />
      </button>

      {/* Zoom Out */}
      <button
        onClick={() => zoomOut()}
        className="flex items-center justify-center rounded-full p-1.5 transition text-[11px]"
        style={{ color: 'var(--text-secondary)' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        title="Zoom Out"
      >
        <Minus size={13} />
      </button>

      <div className="h-4 w-px" style={{ backgroundColor: 'var(--border)' }} />

      {/* Fit Screen */}
      <button
        onClick={() => fitView({ padding: 0.2 })}
        className="flex items-center justify-center rounded-full p-1.5 transition text-[11px]"
        style={{ color: 'var(--text-secondary)' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        title="Fit Screen"
      >
        <Maximize size={13} />
      </button>

      {/* Lock Canvas */}
      <button
        onClick={toggleLock}
        className="flex items-center justify-center rounded-full p-1.5 transition text-[11px]"
        style={{ color: isLocked ? 'var(--status-warning)' : 'var(--text-secondary)' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        title={isLocked ? 'Unlock Canvas' : 'Lock Canvas'}
      >
        {isLocked ? <Lock size={13} /> : <Unlock size={13} />}
      </button>

      <div className="h-4 w-px" style={{ backgroundColor: 'var(--border)' }} />

      {/* Delete Selected Node */}
      <button
        onClick={handleDelete}
        disabled={!selectedNodeId}
        className="flex items-center justify-center rounded-full p-1.5 transition text-[11px] disabled:opacity-30 disabled:cursor-not-allowed"
        style={{ color: 'var(--status-danger)' }}
        onMouseEnter={(e) => {
          if (selectedNodeId) {
            e.currentTarget.style.backgroundColor = 'var(--status-danger-bg)';
          }
        }}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        title="Delete Selected Node"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}
