import { useState, useEffect, useCallback, useRef } from 'react';
import { Shield, TrendingUp, Wrench, DollarSign, AlertTriangle, type LucideIcon } from 'lucide-react';
import { ReactFlow, Background, BackgroundVariant, MiniMap, useReactFlow } from '@xyflow/react';
// @ts-expect-error side-effect CSS import
import '@xyflow/react/dist/style.css';
import { useGraphStore, genId } from './graphStore';
import { useWorkspaceLayout } from './stores/useWorkspaceLayout';
import { api } from './api';
import type { Provider } from './api';
import { TEMPLATES, resolveTemplate } from './data/templates';
import { getAllServices, type ServiceConfig } from './services/cloudApi';

import Dashboard from './Dashboard';
import CustomNode from './components/CustomNode';
import { useDropHandler } from './components/NodePalette';
import NodeInspector from './components/NodeInspector';
import NodeContextMenu from './components/NodeContextMenu';
import AISidebar from './components/AISidebar';
import TopNav from './components/TopNav';
import BottomStatus from './components/BottomStatus';
import EmptyCanvas from './components/EmptyCanvas';
import ArchitectureReview from './components/ArchitectureReview';
import ComparisonPanel from './components/ComparisonPanel';
import Toolbar from './components/Toolbar';
import IconNav from './components/IconNav';
import CommandPalette, { type SearchableService } from './components/CommandPalette';
import FlyoutContent from './components/FlyoutContent';

const nodeTypes = { custom: CustomNode };

// Map score labels to icons/colors for the ArchitectureReview component
const SCORE_ICONS: Record<string, LucideIcon> = {
  Reliability: Shield,
  Security: Shield,
  Scalability: TrendingUp,
  Maintainability: Wrench,
  'Cost Efficiency': DollarSign,
};
function scoreColor(score: number) {
  return score >= 80 ? '#34D399' : score >= 60 ? '#F0A840' : '#EF4444';
}

export default function App() {
  const [view, setView] = useState<'dashboard' | 'editor'>('dashboard');
  const [enabledProviders, setEnabledProviders] = useState<Provider[]>(['aws', 'azure', 'gcp']);
  const [projectName, setProjectName] = useState('Untitled Architecture');
  const [showReview, setShowReview] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [comparisonData, setComparisonData] = useState<{
    providers: any[];
    currentProvider: string;
  } | null>(null);
  const [priceData, setPriceData] = useState<{
    totalCost: number;
    breakdown: { nodeId: string; label: string; category: string; monthlyCost: number }[];
    comparison: { provider: string; totalCost: number; color: string; breakdown: any[] }[];
  } | null>(null);
  const [health, setHealth] = useState(92);
  const [warnings, setWarnings] = useState(3);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [reviewData, setReviewData] = useState<any>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [priceError, setPriceError] = useState('');
  const importInputRef = useRef<HTMLInputElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  // ── Milestone 5: Command Palette ──
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [searchableServices, setSearchableServices] = useState<SearchableService[]>([]);

  // ── Milestone 1/2: Workspace Layout ──
  const {
    activePanel,
    selectedNodeId: layoutSelectedNodeId,
    selectNode,
    deselectNode,
    closeAiAssistant,
    isLocked,
  } = useWorkspaceLayout();

  // Debug hook to invoke comparison panel if needed
  useEffect(() => {
    (window as any).showComparisonPanel = (provs: any, current: string) => {
      setComparisonData({ providers: provs, currentProvider: current });
      setShowComparison(true);
    };
    return () => {
      delete (window as any).showComparisonPanel;
    };
  }, []);
  const nodes = useGraphStore((s) => s.nodes);
  const totalCost = nodes.reduce((sum, n) => sum + (n.data.monthlyCost || 0), 0);
  const edges = useGraphStore((s) => s.edges);
  const onNodesChange = useGraphStore((s) => s.onNodesChange);
  const onEdgesChange = useGraphStore((s) => s.onEdgesChange);
  const onConnect = useGraphStore((s) => s.onConnect);
  const setContextMenu = useGraphStore((s) => s.setContextMenu);
  const toGraph = useGraphStore((s) => s.toGraph);

  // Keep graphStore.selectedNodeId in sync with workspace layout
  const setSelectedNodeId = useCallback(
    (id: string | null) => {
      useGraphStore.getState().setSelectedNodeId(id);
      if (id) {
        selectNode(id);
      } else {
        deselectNode();
      }
    },
    [selectNode, deselectNode]
  );

  const onDrop = useDropHandler();
  const { fitView } = useReactFlow();

  // Load searchable services for command palette
  useEffect(() => {
    getAllServices().then((services) => {
      setSearchableServices(
        services.map((s: ServiceConfig) => ({
          id: s.id,
          displayName: s.displayName,
          description: s.description,
          category: s.category,
          provider: s.provider as Provider,
          aliases: s.aliases,
        }))
      );
    });
  }, []);

  // ── Milestone 5: Global keyboard shortcuts ──
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Cmd+K or / to open command palette (don't trigger when typing in input)
      if (
        (e.key === 'k' && (e.metaKey || e.ctrlKey)) ||
        (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName))
      ) {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      // Escape to deselect/close
      if (e.key === 'Escape') {
        if (commandPaletteOpen) {
          setCommandPaletteOpen(false);
        } else if (layoutSelectedNodeId) {
          setSelectedNodeId(null);
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, layoutSelectedNodeId, setSelectedNodeId]);

  // Compute costs when nodes change
  // IMPORTANT: updateMultipleNodesData mutates `nodes`, which is a dependency.
  // We must compare costs before updating to break the infinite loop.
  useEffect(() => {
    if (nodes.length === 0) {
      setPriceData(null);
      setPriceError('');
      return;
    }
    const timer = setTimeout(() => {
      const graph = toGraph();
      api
        .priceGraph(graph)
        .then((data) => {
          setPriceError('');

          // Only update node costs if they actually changed — prevents re-render loop
          const store = useGraphStore.getState();
          const currentNodes = store.nodes;
          const updates = data.breakdown
            .map((b) => ({ id: b.nodeId, data: { monthlyCost: b.monthlyCost } }))
            .filter((u) => {
              const existing = currentNodes.find((n) => n.id === u.id);
              return !existing || existing.data.monthlyCost !== u.data.monthlyCost;
            });

          if (updates.length > 0) {
            store.updateMultipleNodesData(updates);
          }

          setPriceData({
            totalCost: data.totalCost,
            breakdown: data.breakdown,
            comparison: data.comparison.map((c) => ({
              provider: c.provider,
              totalCost: c.totalCost,
              color:
                c.provider === 'aws'
                  ? '#FF9900'
                  : c.provider === 'azure'
                  ? '#0078D4'
                  : '#4285F4',
              breakdown: c.breakdown,
            })),
          });
          // Compute health based on architecture
          const hasLB = nodes.some((n) => n.data.category === 'load_balancer');
          const hasDB = nodes.some((n) => n.data.category === 'database');
          const hasCache = nodes.some((n) => n.data.category === 'serverless');
          const baseHealth = 80;
          let h = baseHealth;
          if (hasLB) h += 5;
          if (hasDB) h += 3;
          if (hasCache) h += 2;
          if (nodes.length > 5) h += 2;
          setHealth(Math.min(h, 100));
          // Compute warnings
          let w = 0;
          if (!hasLB) w++;
          if (!hasCache) w++;
          if (nodes.length < 3) w++;
          setWarnings(w);
        })
        .catch((err) => {
          console.error('Price graph error:', err);
          setPriceError('Pricing unavailable for this configuration. Please adjust your setup.');
        });
    }, 500);
    return () => clearTimeout(timer);
  }, [nodes, edges, toGraph]);

  // Update saved time when nodes change
  useEffect(() => {
    if (nodes.length > 0) {
      setSavedAt(new Date());
    }
  }, [nodes]);

  // Load shared architecture from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const graphParam = params.get('graph');
    if (graphParam) {
      try {
        const graph = JSON.parse(atob(graphParam));
        if (graph.nodes && graph.edges) {
          const store = useGraphStore.getState();
          store.clearCanvas();
          store.loadFromGraph(graph);
          setView('editor');
          setTimeout(() => fitView({ padding: 0.2 }), 150);
        }
      } catch {
        console.error('Failed to decode shared graph from URL');
      }
    }
  }, []); // run once on mount

  const handleShare = useCallback(() => {
    const graph = toGraph();
    const encoded = btoa(JSON.stringify(graph));
    const url = `${window.location.origin}${window.location.pathname}?graph=${encoded}`;
    navigator.clipboard.writeText(url).then(() => {
      alert('Link copied to clipboard! Share this URL to let others view your architecture.');
    });
  }, [toGraph]);

  const handleExport = useCallback(() => {
    const graph = toGraph();
    const blob = new Blob([JSON.stringify(graph, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [toGraph, projectName]);

  const handleGenerateTerraform = useCallback(() => {
    const graph = toGraph();
    const provider = graph.nodes[0]?.provider || 'aws';
    const regions = [...new Set(graph.nodes.map(n => n.region).filter(Boolean))];
    const region = regions[0] || 'us-east-1';

    let tf = `# Terraform generated by CloudArchitect\n`;
    tf += `terraform {\n  required_providers {\n    ${provider} = {\n      source = "hashicorp/${provider}"\n    }\n  }\n}\n`;
    tf += `provider "${provider}" {\n  region = "${region}"\n}\n\n`;

    graph.nodes.forEach((n) => {
      const name = n.label.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
      const r = n.region || region;
      switch (n.provider) {
        case 'aws':
          switch (n.category) {
            case 'compute':
              tf += `resource "aws_instance" "${name}" {\n  ami           = "ami-0c02fb55956c7d316"\n  instance_type = "${n.tier === 'small' ? 't3.small' : n.tier === 'medium' ? 't3.medium' : 'm5.xlarge'}"\n  tags = { Name = "${n.label}" }\n}\n\n`;
              break;
            case 'database':
              tf += `resource "aws_db_instance" "${name}" {\n  identifier = "${name.toLowerCase()}"\n  engine     = "postgres"\n  instance_class = "${n.tier === 'small' ? 'db.t3.micro' : n.tier === 'medium' ? 'db.t3.medium' : 'db.m5.xlarge'}"\n  allocated_storage = 20\n  tags = { Name = "${n.label}" }\n}\n\n`;
              break;
            case 'storage':
              tf += `resource "aws_s3_bucket" "${name}" {\n  bucket = "${name.toLowerCase()}-bucket"\n  tags = { Name = "${n.label}" }\n}\n\n`;
              break;
            case 'serverless':
              tf += `resource "aws_lambda_function" "${name}" {\n  function_name = "${n.label}"\n  runtime = "nodejs20.x"\n  handler = "index.handler"\n  role = aws_iam_role.lambda_role.arn\n  memory_size = ${n.tier === 'small' ? 128 : n.tier === 'medium' ? 512 : 1024}\n}\n\n`;
              break;
            case 'cdn':
              tf += `resource "aws_cloudfront_distribution" "${name}" {\n  enabled = true\n  # Configuration placeholder\n  tags = { Name = "${n.label}" }\n}\n\n`;
              break;
            case 'load_balancer':
              tf += `resource "aws_lb" "${name}" {\n  name = "${name.toLowerCase()}"\n  internal = false\n  load_balancer_type = "application"\n  tags = { Name = "${n.label}" }\n}\n\n`;
              break;
          }
          break;
        case 'azure':
          switch (n.category) {
            case 'compute':
              tf += `resource "azurerm_linux_virtual_machine" "${name}" {\n  name = "${n.label}"\n  location = "${r}"\n  size = "${n.tier === 'small' ? 'Standard_B1s' : n.tier === 'medium' ? 'Standard_B2s' : 'Standard_D4s_v3'}"\n  tags = { Name = "${n.label}" }\n}\n\n`;
              break;
            case 'database':
              tf += `resource "azurerm_postgresql_flexible_server" "${name}" {\n  name = "${name.toLowerCase()}"\n  location = "${r}"\n  sku_name = "${n.tier === 'small' ? 'B_Standard_B1ms' : n.tier === 'medium' ? 'GP_Standard_D4s_v3' : 'MO_Standard_E4s_v3'}"\n  tags = { Name = "${n.label}" }\n}\n\n`;
              break;
            case 'storage':
              tf += `resource "azurerm_storage_account" "${name}" {\n  name = "${name.toLowerCase()}"\n  location = "${r}"\n  account_tier = "Standard"\n  account_replication_type = "LRS"\n  tags = { Name = "${n.label}" }\n}\n\n`;
              break;
            default:
              tf += `# Azure ${n.category} ${n.label} - configuration needed\n\n`;
          }
          break;
        default:
          tf += `# ${n.provider} ${n.category} ${n.label} - manual config needed\n\n`;
      }
    });

    const blob = new Blob([tf], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName.replace(/\s+/g, '_')}.tf`;
    a.click();
    URL.revokeObjectURL(url);
  }, [toGraph, projectName]);

  const handleDeploy = useCallback(() => {
    alert('Deploy: Coming soon! This feature requires cloud provider credentials. Run `terraform apply` after generating your Terraform configuration.');
  }, []);

  const handleCompareCloud = useCallback(() => {
    if (!priceData) return;
    const currentProvider = nodes[0]?.data?.provider || 'aws';
    setComparisonData({
      providers: priceData.comparison,
      currentProvider,
    });
    setShowComparison(true);
  }, [priceData, nodes]);

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: any) => {
      event.preventDefault();
      setSelectedNodeId(node.id);
      const flowEl = (event.target as HTMLElement).closest('.react-flow');
      const rect = flowEl?.getBoundingClientRect();
      if (rect) {
        setContextMenu(
          node.id,
          {
            x: event.clientX - rect.left + 80,
            y: event.clientY - rect.top,
          }
        );
      }
    },
    [setSelectedNodeId, setContextMenu]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setContextMenu(null, null);
  }, [setSelectedNodeId, setContextMenu]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  // ---- Dashboard callbacks ----
  const handleToggleProvider = useCallback((provider: Provider) => {
    setEnabledProviders((prev) =>
      prev.includes(provider) ? prev.filter((p) => p !== provider) : [...prev, provider]
    );
  }, []);

  const handleStartNew = useCallback(
    (templateId?: string) => {
      const store = useGraphStore.getState();
      store.clearCanvas();
      setView('editor');
      if (templateId) {
        const template = TEMPLATES.find((t) => t.id === templateId);
        if (template) {
          const resolved = resolveTemplate(template, enabledProviders[0]);
          store.loadFromGraph(resolved);
          setTimeout(() => fitView({ padding: 0.2 }), 100);
        }
      }
    },
    [enabledProviders, fitView]
  );

  const handleImportTerraform = useCallback(() => {
    importInputRef.current?.click();
  }, []);

  const handleImportFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const data = JSON.parse(text);
        if (data.nodes && data.edges) {
          const store = useGraphStore.getState();
          store.clearCanvas();
          store.loadFromGraph(data);
          setView('editor');
          setTimeout(() => fitView({ padding: 0.2 }), 100);
        } else if (data.graph && data.graph.nodes && data.graph.edges) {
          const store = useGraphStore.getState();
          store.clearCanvas();
          store.loadFromGraph(data.graph);
          setView('editor');
          setTimeout(() => fitView({ padding: 0.2 }), 100);
        } else {
          alert('Invalid file format. Expected JSON with nodes and edges.');
        }
      } catch (err) {
        alert('Failed to parse file: ' + (err as Error).message);
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // reset so same file can be selected again
  }, [fitView]);

  const handleUploadDiagram = useCallback(() => {
    uploadInputRef.current?.click();
  }, []);

  const handleUploadFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    alert('Diagram upload: Image-to-graph conversion is not yet implemented. Try importing a JSON architecture file instead.');
    e.target.value = '';
  }, []);

  const handleQuickStart = useCallback((prompt: string) => {
    const store = useGraphStore.getState();
    store.clearCanvas();
    setView('editor');
    // Create a minimal arch based on the quick-start prompt
    if (prompt.includes('cost') || prompt.includes('security')) {
      store.loadFromGraph({
        nodes: [
          { id: 'cdn-1', category: 'cdn', provider: 'aws', tier: 'small', label: 'CDN' },
          { id: 'app-1', category: 'compute', provider: 'aws', tier: 'medium', label: 'App Server' },
          { id: 'db-1', category: 'database', provider: 'aws', tier: 'medium', label: 'Database' },
        ],
        edges: [
          { from: 'cdn-1', to: 'app-1' },
          { from: 'app-1', to: 'db-1' },
        ],
      });
    } else {
      store.loadFromGraph({
        nodes: [
          { id: 'lb-1', category: 'load_balancer', provider: 'aws', tier: 'medium', label: 'Load Balancer' },
          { id: 'app-1', category: 'compute', provider: 'aws', tier: 'medium', label: 'App Server' },
          { id: 'app-2', category: 'compute', provider: 'aws', tier: 'medium', label: 'App Server 2' },
          { id: 'db-1', category: 'database', provider: 'aws', tier: 'medium', label: 'Database' },
          { id: 'cache-1', category: 'serverless', provider: 'aws', tier: 'small', label: 'Cache' },
        ],
        edges: [
          { from: 'lb-1', to: 'app-1' },
          { from: 'lb-1', to: 'app-2' },
          { from: 'app-1', to: 'db-1' },
          { from: 'app-2', to: 'db-1' },
          { from: 'app-1', to: 'cache-1' },
        ],
      });
    }
    setTimeout(() => fitView({ padding: 0.2 }), 100);
  }, [fitView]);

  const handleReviewClick = useCallback(async () => {
    setShowReview(true);
    setReviewLoading(true);
    setReviewError('');
    try {
      const graph = toGraph();
      const data = await api.reviewGraph(graph);
      // Map API scores to include icons/colors for ArchitectureReview component
      const mappedScores = data.scores.map((s: any) => ({
        label: s.label,
        score: s.score,
        icon: SCORE_ICONS[s.label] || Shield,
        color: scoreColor(s.score),
      }));
      setReviewData({ ...data, scores: mappedScores });
    } catch (err: any) {
      console.error('Review error:', err);
      setReviewError('Unable to generate review. Using local analysis instead.');
      // Fallback to local heuristics if API fails
      setReviewData({
        overallScore: health,
        scores: [
          { label: 'Reliability', score: 75, icon: Shield, color: '#34D399' },
          { label: 'Security', score: 70, icon: Shield, color: '#F0A840' },
          { label: 'Scalability', score: 80, icon: TrendingUp, color: '#34D399' },
          { label: 'Maintainability', score: 72, icon: Wrench, color: '#34D399' },
          { label: 'Cost Efficiency', score: 65, icon: DollarSign, color: '#F0A840' },
        ],
        findings: [
          { issue: 'Could not reach AI review service', suggestion: 'Review generated from local heuristics. Start the backend server for full AI analysis.', severity: 'high' },
        ],
        evolution: [
          { users: 'Current', recommendation: 'Architecture review unavailable', confidence: 'Low' },
        ],
        recommendations: ['Ensure backend server is running on localhost:3001'],
        assumptions: 'Fallback review generated because the AI review service is unavailable.',
      });
    } finally {
      setReviewLoading(false);
    }
  }, [toGraph, health]);

  // ── Milestone 5: Command palette service selection ──
  const handleServiceSelect = useCallback(
    (svc: SearchableService) => {
      const store = useGraphStore.getState();

      // If a node is selected, replace its service
      if (layoutSelectedNodeId) {
        store.updateNodeData(layoutSelectedNodeId, {
          serviceName: svc.id,
          label: svc.displayName,
          category: svc.category as any,
          provider: svc.provider,
        });
      } else {
        // Drop a new node on the canvas at a default position
        store.addNode({
          id: genId(),
          type: 'custom',
          position: { x: 300 + Math.random() * 200, y: 200 + Math.random() * 200 },
          data: {
            label: svc.displayName,
            category: svc.category as any,
            provider: svc.provider,
            tier: 'medium',
            serviceName: svc.id,
          },
        });
      }
    },
    [layoutSelectedNodeId]
  );

  // ── Milestone 4: Category selection for flyout ──
  const { leftNavExpandedCategory } = useWorkspaceLayout();

  if (view === 'dashboard') {
    return (
      <Dashboard
        enabledProviders={enabledProviders}
        onToggleProvider={handleToggleProvider}
        onStartNew={handleStartNew}
        onImportTerraform={handleImportTerraform}
        onUploadDiagram={handleUploadDiagram}
        onQuickStart={handleQuickStart}
      />
    );
  }

  // ── Determine selected region from first node ──
  const selectedRegion = nodes[0]?.data?.region || 'us-east-1';

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden" style={{ backgroundColor: 'var(--bg-page)' }}>
      <TopNav
        projectName={projectName}
        onProjectNameChange={setProjectName}
        onReviewClick={handleReviewClick}
        onShareClick={handleShare}
        onExportClick={handleExport}
        onGenerateTerraformClick={handleGenerateTerraform}
        onDeployClick={handleDeploy}
        onCompareClick={handleCompareCloud}
        savedAt={savedAt}
        monthlyCost={totalCost}
        hourlyCost={totalCost / 720}
        health={health}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* ── Milestone 4: Icon Rail + Flyout ── */}
        <IconNav
          onCategorySelect={() => {}}
          onSearchClick={() => setCommandPaletteOpen(true)}
          flyoutContent={
            leftNavExpandedCategory ? (
              <FlyoutContent
                category={leftNavExpandedCategory}
                enabledProviders={enabledProviders}
                onLoadTemplate={handleStartNew}
              />
            ) : undefined
          }
        />

        {/* ── Canvas ── */}
        <div className="flex-1 relative min-w-0">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeContextMenu={onNodeContextMenu}
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
            onPaneClick={onPaneClick}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            fitView
            snapToGrid
            snapGrid={[15, 15]}
            proOptions={{ hideAttribution: true }}
            defaultEdgeOptions={{
              type: 'smoothstep',
              animated: true,
              style: { stroke: 'var(--border-strong)', strokeWidth: 2 },
            }}
            nodesDraggable={!isLocked}
            nodesConnectable={!isLocked}
            elementsSelectable={!isLocked}
            panOnDrag={!isLocked}
            zoomOnScroll={!isLocked}
            zoomOnPinch={!isLocked}
            zoomOnDoubleClick={!isLocked}
          >
            <Background color="var(--border)" gap={20} size={1} variant={BackgroundVariant.Dots} />
            <MiniMap
              nodeColor={() => 'var(--border-strong)'}
              nodeStrokeColor={() => 'var(--text-muted)'}
              maskColor="rgba(11,12,15,0.7)"
              style={{ backgroundColor: 'var(--bg-surface-1)' }}
            />
          </ReactFlow>

          <Toolbar />

          {/* Empty Canvas State */}
          {nodes.length === 0 && <EmptyCanvas onGeneratePrompt={(_prompt) => {
            const store = useGraphStore.getState();
            store.loadFromGraph({
              nodes: [
                { id: 'node-1', category: 'compute', provider: enabledProviders[0], tier: 'medium', label: 'App Server' },
                { id: 'node-2', category: 'database', provider: enabledProviders[0], tier: 'medium', label: 'Database' },
                { id: 'node-3', category: 'cdn', provider: enabledProviders[0], tier: 'small', label: 'CDN' },
              ],
              edges: [
                { from: 'node-3', to: 'node-1' },
                { from: 'node-1', to: 'node-2' },
              ],
            });
          }} />}
        </div>

        {/* ── Milestone 1/2: Context Panel (0 or 1 panel, animated) ── */}
        <div
          className="shrink-0 flex flex-col border-l overflow-hidden"
          style={{
            width: activePanel ? 360 : 0,
            borderColor: activePanel ? 'var(--border)' : 'transparent',
            transition: 'width 200ms ease',
          }}
        >
          {activePanel === 'inspector' && layoutSelectedNodeId && <NodeInspector />}
          {activePanel === 'ai' && (
            <AISidebar
              health={health}
              onReviewClick={handleReviewClick}
              onClose={closeAiAssistant}
            />
          )}
        </div>
      </div>

      {/* Price Error Toast */}
      {priceError && (
        <div className="flex items-center gap-2 px-4 py-1.5 text-[11px]" style={{ backgroundColor: 'var(--status-danger-bg)', color: 'var(--status-danger)', borderTop: '1px solid var(--border)' }}>
          <AlertTriangle size={12} />
          {priceError}
        </div>
      )}

      {/* ── Milestone 9: Bottom Status Bar (full data row) ── */}
      <BottomStatus
        monthlyCost={totalCost}
        hourlyCost={totalCost / 720}
        health={health}
        warnings={warnings}
        selectedRegion={selectedRegion}
      />

      {/* Context Menu */}
      <NodeContextMenu />

      {/* Architecture Review Modal */}
      {showReview && (
        <ArchitectureReview
          onClose={() => setShowReview(false)}
          monthlyCost={totalCost}
          potentialSavings={priceData ? Math.max(0, totalCost - Math.min(...priceData.comparison.map(c => c.totalCost))) : 0}
          overallScore={reviewData?.overallScore ?? 0}
          scores={reviewData?.scores ?? []}
          findings={reviewData?.findings ?? []}
          evolution={reviewData?.evolution ?? []}
          recommendations={reviewData?.recommendations ?? []}
          assumptions={reviewData?.assumptions ?? ''}
          loading={reviewLoading}
          error={reviewError}
        />
      )}

      {/* Comparison Panel Modal */}
      {showComparison && comparisonData && (
        <ComparisonPanel
          onClose={() => setShowComparison(false)}
          providers={comparisonData.providers}
          currentProvider={comparisonData.currentProvider}
        />
      )}

      {/* ── Milestone 5: Command Palette ── */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        services={searchableServices}
        onSelectService={handleServiceSelect}
      />

      {/* Hidden file inputs */}
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleImportFile}
      />
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/png,image/svg+xml,image/jpeg"
        className="hidden"
        onChange={handleUploadFile}
      />
    </div>
  );
}
