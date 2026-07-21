import { ZoomIn, ZoomOut, Maximize2, Undo, Redo, Download } from 'lucide-react';

export default function Toolbar() {
  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 rounded-xl px-2 py-1.5 shadow-lg" style={{ backgroundColor: '#15171F', border: '1px solid #262A38' }}>
      {[
        { icon: ZoomIn, label: 'Zoom in' },
        { icon: ZoomOut, label: 'Zoom out' },
        { icon: Maximize2, label: 'Fit view' },
        { type: 'sep' },
        { icon: Undo, label: 'Undo' },
        { icon: Redo, label: 'Redo' },
        { type: 'sep' },
        { icon: Download, label: 'Export' },
      ].map((item: any, i) =>
        item.type === 'sep' ? (
          <div key={i} className="w-px h-5 mx-1" style={{ backgroundColor: '#262A38' }} />
        ) : (
          <button
            key={item.label}
            title={item.label}
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-[#1D202B]"
            style={{ color: '#979BB0' }}
          >
            <item.icon size={15} />
          </button>
        )
      )}
    </div>
  );
}