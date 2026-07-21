import { useState, useCallback, useRef } from 'react';
import {
  ReactFlow, Background, MiniMap, Controls, useNodesState, useEdgesState, type Node, type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { AlertTriangle } from 'lucide-react';
import { PROVIDER_INFO, NODE_CATEGORY_META, MOCK_REVIEW } from '../data/mock';
import type { Provider, Category, Tier, ArchitectNode as ArchNode } from '../types';
import CustomNode from '../components/CustomNode';
import NodePalette from '../components/NodePalette';
import NodeInspector from '../components/NodeInspector';
import AISidebar from '../components/AISidebar';
import TopNav from '../components/TopNav';
import BottomStatus from '../components/BottomStatus';
import EmptyCanvas from '../components/EmptyCanvas';
import Toolbar from '../components/Toolbar';
import ArchitectureReview from '../components/ArchitectureReview';
import ComparisonPanel from '../components/ComparisonPanel';

const nodeTypes = { custom: CustomNode };

const INITIAL_NODES: Node[] = [
  {
    id: 'cdn-1',
    type: 'custom',
    position: { x: 120, y: 50 },
    data: { label: 'CDN', provider: 'aws' as Provider, category: 'cdn' as Category, tier: 'small' as Tier, monthlyCost: 85 },
  },
  {
    id: 'lb-1',
    type: 'custom',
    position: { x: 120, y: 180 },
    data: { label: 'Load Balancer', provider: 'aws' as Provider, category: 'load_balancer' as Category, tier: 'medium' as Tier, monthlyCost: 22 },
  },
  {
    id: 'app-1',
    type: 'custom',
    position: { x: 120, y: 310 },
    data: { label: 'App Server', provider: 'aws' as Provider, category: 'compute' as Category, tier: 'medium' as Tier, monthlyCost: 68 },
  },
  {
    id: 'db-1',
    type: 'custom',
    position: { x: 120, y: 440 },
    data: { label: 'Database', provider: 'aws' as Provider, category: 'database' as Category, tier: 'medium' as Tier, monthlyCost: 145 },
  },
  {
    id: 'cache-1',
    type: 'custom',
    position: { x: 420, y: 310 },
    data: { label: 'Cache', provider: 'aws' as Provider, category: 'serverless' as Category, tier: 'small' as Tier, monthlyCost: 15 },
  },
];

const INITIAL_EDGES: Edge[] = [
  { id: 'e-cdn-lb', source: 'cdn-1', target: 'lb-1', animated: true },
  { id: 'e-lb-app', source: 'lb-1', target: 'app-1' },
  { id: 'e-app-db', source: 'app-1', target: 'db-1' },
  { id: 'e-app-cache', source: 'app-1', target: 'cache-1' },
];

const COMPARISON_DATA = {
  providers: [
    { provider: 'aws', totalCost: 415, color: '#FF9900', breakdown: [
      { nodeId: 'cdn-1', label: 'CDN', category: 'cdn', monthlyCost: 85 },
      { nodeId: 'lb-1', label: 'Load Balancer', category: 'load_balancer', monthlyCost: 22 },
      { nodeId: 'app-1', label: 'App Server', category: 'compute', monthlyCost: 68 },
      { nodeId: 'db-1', label: 'Database', category: 'database', monthlyCost: 145 },
      { nodeId: 'cache-1', label: 'Cache', category: 'serverless', monthlyCost: 15 },
    ]},
    { provider: 'azure', totalCost: 397, color: '#0078D4', breakdown: [
      { nodeId: 'cdn-1', label: 'CDN', category: 'cdn', monthlyCost: 72 },
      { nodeId: 'lb-1', label: 'Load Balancer', category: 'load_balancer', monthlyCost: 18 },
      { nodeId: 'app-1', label: 'App Server', category: 'compute', monthlyCost: 74 },
      { nodeId: 'db-1', label: 'Database', category: 'database', monthlyCost: 152 },
      { nodeId: 'cache-1', label: 'Cache', category: 'serverless', monthlyCost: 12 },
    ]},
    { provider: 'gcp', totalCost: 378, color: '#4285F4', breakdown: [
      { nodeId: 'cdn-1', label: 'CDN', category: 'cdn', monthlyCost: 60 },
      { nodeId: 'lb-1', label: 'Load Balancer', category: 'load_balancer', monthlyCost: 16 },
      { nodeId: 'app-1', label: 'App Server', category: 'compute', monthlyCost: 58 },
      { nodeId: 'db-1', label: 'Database', category: 'database', monthlyCost: 168 },
      { nodeId: 'cache-1', label: 'Cache', category: 'serverless', monthlyCost: 10 },
    ]},
  ],
  currentProvider: 'aws',
};

export default function Canvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState(INITIAL_EDGES);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState('Untitled Architecture');
  const [showReview, setShowReview] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [health] = useState(88);
  const [warnings] = useState(2);
  const [totalCost] = useState(415);
  const savedAt = useState(new Date())[0];

  const onConnect = useCallback((params: any) => {
    setEdges((eds) => [...eds, { ...params, id: `e-${params.source}-${params.target}` }]);
  }, [setEdges]);

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNodeId(node.id);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/reactflow');
    if (!type) return;
    const position = { x: e.clientX - 180, y: e.clientY - 40 };
    const newId = `${type}-${Date.now()}`;
    const newNode: Node = {
      id: newId,
      type: 'custom',
      position,
      data: { label: type.charAt(0).toUpperCase() + type.slice(1), provider: 'aws' as Provider, category: type as Category, tier: 'medium' as Tier, monthlyCost: 50 },
    };
    setNodes((nds) => [...nds, newNode]);
  }, [setNodes]);

  const handleShare = useCallback(() => {
    const url = `${window.location.origin}${window.location.pathname}`;
    navigator.clipboard.writeText(url).then(() => alert('Link copied!'));
  }, []);

  const handleExport = useCallback(() => {
    const blob = new Blob([JSON.stringify({ nodes, edges }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${projectName.replace(/\s+/g, '_')}.json`;
    a.click();
  }, [nodes, edges, projectName]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#0E0F14]">
      <TopNav
        projectName={projectName}
        onProjectNameChange={setProjectName}
        onReviewClick={() => setShowReview(true)}
        onCompareClick={() => setShowComparison(true)}
        onShareClick={handleShare}
        onExportClick={handleExport}
        savedAt={savedAt}
        monthlyCost={totalCost}
        health={health}
        warnings={warnings}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar */}
        <div className="w-[260px] shrink-0 flex flex-col border-r" style={{ borderColor: '#262A38' }}>
          <NodePalette />
        </div>

        {/* Canvas */}
        <div className="flex-1 relative min-w-0">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            fitView
            proOptions={{ hideAttribution: true }}
          >
            <Background color="#262A38" gap={16} size={1} />
            <MiniMap
              nodeColor={() => '#32374A'}
              nodeStrokeColor={() => '#5F6480'}
              maskColor="rgba(14,15,20,0.8)"
              style={{ backgroundColor: '#15171F' }}
            />
            <Controls />
          </ReactFlow>

          <Toolbar />

          {/* Empty state */}
          {nodes.length === 0 && <EmptyCanvas />}
        </div>

        {/* Right panels */}
        <div className="w-[300px] shrink-0 flex flex-col border-l" style={{ borderColor: '#262A38' }}>
          {selectedNodeId ? <NodeInspector nodeId={selectedNodeId} /> : <div className="flex-1" />}
          <div className="border-t" style={{ borderColor: '#262A38' }}>
            <AISidebar health={health} onReviewClick={() => setShowReview(true)} />
          </div>
        </div>
      </div>

      {/* Bottom */}
      <BottomStatus onReviewClick={() => setShowReview(true)} />

      {/* Modals */}
      {showReview && (
        <ArchitectureReview
          onClose={() => setShowReview(false)}
          monthlyCost={totalCost}
          potentialSavings={97}
          overallScore={MOCK_REVIEW.overallScore}
          scores={MOCK_REVIEW.scores}
          findings={MOCK_REVIEW.findings}
          recommendations={MOCK_REVIEW.recommendations}
        />
      )}
      {showComparison && (
        <ComparisonPanel
          onClose={() => setShowComparison(false)}
          providers={COMPARISON_DATA.providers}
          currentProvider={COMPARISON_DATA.currentProvider}
        />
      )}
    </div>
  );
}