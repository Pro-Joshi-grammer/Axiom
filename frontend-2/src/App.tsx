import { useState, useCallback } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import Home from './pages/Home';
import Canvas from './pages/Canvas';

export default function App() {
  const [view, setView] = useState<'home' | 'canvas'>('home');

  const handleOpenCanvas = useCallback(() => setView('canvas'), []);
  const handleBackHome = useCallback(() => setView('home'), []);
  const handleStartNew = useCallback((_templateId?: string) => setView('canvas'), []);
  const handleImportArchitecture = useCallback(() => setView('canvas'), []);
  const handleUploadDiagram = useCallback(() => setView('canvas'), []);

  if (view === 'canvas') {
    return (
      <ReactFlowProvider>
        <Canvas />
      </ReactFlowProvider>
    );
  }

  return (
    <Home
      onStartNew={handleStartNew}
      onImportArchitecture={handleImportArchitecture}
      onUploadDiagram={handleUploadDiagram}
      onOpenCanvas={handleOpenCanvas}
    />
  );
}