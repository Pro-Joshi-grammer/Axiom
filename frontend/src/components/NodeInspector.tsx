import { useState, useEffect } from 'react';
import { useGraphStore } from '../graphStore';
import { api } from '../api';
import type { Category, Provider, Tier } from '../api';
import { useWorkspaceLayout } from '../stores/useWorkspaceLayout';
import { getRegions, getSupportedRegions, getServices, type ProviderRegion } from '../services/cloudApi';
import {
  Trash2,
  Info,
  X,
} from 'lucide-react';

const TIERS: Tier[] = ['small', 'medium', 'large'];

const PROVIDER_COLOR: Record<Provider, string> = {
  aws: '#FF9900',
  azure: '#0078D4',
  gcp: '#4285F4',
};

// ─── Category Normalization Utility ───────────────────────
function normalizeCategory(cat: string): string {
  if (cat === 'cdn' || cat === 'load_balancer') {
    return 'networking';
  }
  return cat;
}

// ─── Service Name → Config Type Mapping ───────────────────────
function getConfigType(serviceName?: string, _provider?: Provider): 'instance' | 'database' | 'storage' | 'serverless' | 'generic' {
  if (!serviceName) return 'generic';
  const sn = serviceName.toLowerCase();
  if (sn.includes('ec2') || sn.includes('virtual machine') || sn.includes('vm') || sn.includes('compute engine')) return 'instance';
  if (sn.includes('rds') || sn.includes('sql') || sn.includes('postgre') || sn.includes('mysql') || sn.includes('maria') || sn.includes('cosmos') || sn.includes('cloud sql')) return 'database';
  if (sn.includes('s3') || sn.includes('blob') || sn.includes('storage') || sn.includes('file')) return 'storage';
  if (sn.includes('lambda') || sn.includes('function') || sn.includes('serverless') || sn.includes('app runner')) return 'serverless';
  return 'generic';
}

// ─── Service-Specific Config Forms ─────────────────────────────

function InstanceConfig({ config, provider, onChange }: { config?: Record<string, any>; provider: Provider; onChange: (c: Record<string, any>) => void }) {
  const c = config || {};
  const instanceFamilies: Record<string, string[]> = {
    aws: ['t3', 't4g', 'm6g', 'm5', 'c6g', 'r6g'],
    azure: ['Standard_B', 'Standard_D', 'Standard_F', 'Standard_E'],
    gcp: ['e2', 'n2', 'n2d', 'c2', 'c3'],
  };
  const families = instanceFamilies[provider] || instanceFamilies.aws;
  const family = (c.family || families[0]) as string;

  const instanceTypes: Record<string, Record<string, string[]>> = {
    aws: {
      t3: ['t3.micro', 't3.small', 't3.medium', 't3.large', 't3.xlarge'],
      t4g: ['t4g.micro', 't4g.small', 't4g.medium', 't4g.large'],
      m6g: ['m6g.medium', 'm6g.large', 'm6g.xlarge', 'm6g.2xlarge'],
      m5: ['m5.large', 'm5.xlarge', 'm5.2xlarge', 'm5.4xlarge'],
      c6g: ['c6g.medium', 'c6g.large', 'c6g.xlarge'],
      r6g: ['r6g.medium', 'r6g.large', 'r6g.xlarge'],
    },
    azure: {
      Standard_B: ['Standard_B1s', 'Standard_B2s', 'Standard_B4ms', 'Standard_B8ms'],
      Standard_D: ['Standard_D2s_v3', 'Standard_D4s_v3', 'Standard_D8s_v3'],
      Standard_F: ['Standard_F2s_v2', 'Standard_F4s_v2', 'Standard_F8s_v2'],
      Standard_E: ['Standard_E2s_v3', 'Standard_E4s_v3', 'Standard_E8s_v3'],
    },
    gcp: {
      e2: ['e2-medium', 'e2-standard-2', 'e2-standard-4', 'e2-highmem-2'],
      n2: ['n2-standard-2', 'n2-standard-4', 'n2-standard-8'],
      n2d: ['n2d-standard-2', 'n2d-standard-4'],
      c2: ['c2-standard-4', 'c2-standard-8'],
      c3: ['c3-standard-4', 'c3-standard-8'],
    },
  };
  const types = (instanceTypes[provider]?.[family] || []);

  const osOptions: Record<string, string[]> = {
    aws: ['Linux', 'Windows', 'RHEL', 'SUSE', 'Ubuntu Pro'],
    azure: ['Linux', 'Windows', 'RHEL', 'SUSE', 'Ubuntu'],
    gcp: ['Linux', 'Windows', 'RHEL', 'SUSE', 'Container-Optimized OS'],
  };

  const purchaseOptions = ['On-Demand', 'Reserved 1yr', 'Reserved 3yr', 'Spot'];

  return (
    <div className="flex flex-col gap-3">
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Instance Family</label>
        <select
          value={family}
          onChange={(e) => onChange({ ...c, family: e.target.value, type: (instanceTypes[provider]?.[e.target.value] || [])[0] })}
          className="w-full rounded border px-2 py-1.5 text-xs outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
        >
          {families.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Instance Type</label>
        <select
          value={c.type || types[0] || ''}
          onChange={(e) => onChange({ ...c, type: e.target.value })}
          className="w-full rounded border px-2 py-1.5 text-xs outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
        >
          {types.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Operating System</label>
        <select
          value={c.os || 'Linux'}
          onChange={(e) => onChange({ ...c, os: e.target.value })}
          className="w-full rounded border px-2 py-1.5 text-xs outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
        >
          {(osOptions[provider] || osOptions.aws).map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Purchase Option</label>
        <div className="flex flex-wrap gap-1">
          {purchaseOptions.map((o) => (
            <button
              key={o}
              onClick={() => onChange({ ...c, purchaseOption: o })}
              className="rounded border px-2 py-1 text-[10px] transition"
              style={{
                borderColor: c.purchaseOption === o ? 'var(--border-strong)' : 'var(--border)',
                backgroundColor: c.purchaseOption === o ? 'var(--bg-surface-2)' : 'transparent',
                color: c.purchaseOption === o ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              {o}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function DatabaseConfig({ config, provider, onChange }: { config?: Record<string, any>; provider: Provider; onChange: (c: Record<string, any>) => void }) {
  const c = config || {};
  const engines: Record<string, string[]> = {
    aws: ['MySQL', 'PostgreSQL', 'MariaDB', 'SQL Server', 'Oracle'],
    azure: ['MySQL', 'PostgreSQL', 'MariaDB', 'SQL Server', 'Cosmos DB'],
    gcp: ['MySQL', 'PostgreSQL', 'SQL Server', 'Firestore'],
  };
  const versions: Record<string, string[]> = {
    MySQL: ['8.0', '5.7', '5.6'],
    PostgreSQL: ['15', '14', '13', '12', '11'],
    MariaDB: ['10.6', '10.5', '10.4'],
    'SQL Server': ['2022', '2019', '2017'],
    Oracle: ['19c', '21c'],
    'Cosmos DB': ['Core', 'MongoDB', 'Cassandra', 'Gremlin'],
    Firestore: ['Native', 'Datastore'],
  };
  const storageTypes: Record<string, string[]> = {
    aws: ['gp2', 'gp3', 'io1', 'io2'],
    azure: ['Premium SSD', 'Standard SSD', 'Standard HDD', 'Ultra Disk'],
    gcp: ['pd-ssd', 'pd-balanced', 'pd-standard', 'pd-extreme'],
  };

  const engine = c.engine || engines[provider]?.[0] || 'MySQL';

  return (
    <div className="flex flex-col gap-3">
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Engine</label>
        <select
          value={engine}
          onChange={(e) => onChange({ ...c, engine: e.target.value })}
          className="w-full rounded border px-2 py-1.5 text-xs outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
        >
          {(engines[provider] || engines.aws).map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Version</label>
        <select
          value={c.version || versions[engine]?.[0] || ''}
          onChange={(e) => onChange({ ...c, version: e.target.value })}
          className="w-full rounded border px-2 py-1.5 text-xs outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
        >
          {(versions[engine] || []).map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Storage Type</label>
        <select
          value={c.storageType || storageTypes[provider]?.[0] || 'gp2'}
          onChange={(e) => onChange({ ...c, storageType: e.target.value })}
          className="w-full rounded border px-2 py-1.5 text-xs outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
        >
          {(storageTypes[provider] || storageTypes.aws).map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Multi-AZ</label>
        <div className="flex gap-1">
          {['Yes', 'No'].map((o) => (
            <button
              key={o}
              onClick={() => onChange({ ...c, multiAZ: o === 'Yes' })}
              className="flex-1 rounded border px-2 py-1 text-[10px] transition"
              style={{
                borderColor: (c.multiAZ ? 'Yes' : 'No') === o ? 'var(--border-strong)' : 'var(--border)',
                backgroundColor: (c.multiAZ ? 'Yes' : 'No') === o ? 'var(--bg-surface-2)' : 'transparent',
                color: (c.multiAZ ? 'Yes' : 'No') === o ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              {o}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function StorageConfig({ config, provider, onChange }: { config?: Record<string, any>; provider: Provider; onChange: (c: Record<string, any>) => void }) {
  const c = config || {};
  const storageClasses: Record<string, string[]> = {
    aws: ['Standard', 'Standard-IA', 'Intelligent-Tiering', 'Glacier IR', 'Glacier Deep Archive'],
    azure: ['Hot', 'Cool', 'Archive'],
    gcp: ['Standard', 'Nearline', 'Coldline', 'Archive'],
  };

  return (
    <div className="flex flex-col gap-3">
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Storage Class</label>
        <select
          value={c.storageClass || 'Standard'}
          onChange={(e) => onChange({ ...c, storageClass: e.target.value })}
          className="w-full rounded border px-2 py-1.5 text-xs outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
        >
          {(storageClasses[provider] || storageClasses.aws).map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Versioning</label>
        <div className="flex gap-1">
          {['Enabled', 'Disabled'].map((o) => (
            <button
              key={o}
              onClick={() => onChange({ ...c, versioning: o === 'Enabled' })}
              className="flex-1 rounded border px-2 py-1 text-[10px] transition"
              style={{
                borderColor: (c.versioning ? 'Enabled' : 'Disabled') === o ? 'var(--border-strong)' : 'var(--border)',
                backgroundColor: (c.versioning ? 'Enabled' : 'Disabled') === o ? 'var(--bg-surface-2)' : 'transparent',
                color: (c.versioning ? 'Enabled' : 'Disabled') === o ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              {o}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Encryption</label>
        <select
          value={c.encryption || 'SSE-S3'}
          onChange={(e) => onChange({ ...c, encryption: e.target.value })}
          className="w-full rounded border px-2 py-1.5 text-xs outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
        >
          {provider === 'aws' && <>
            <option value="SSE-S3">SSE-S3 (AWS managed)</option>
            <option value="SSE-KMS">SSE-KMS (Customer managed)</option>
            <option value="DSSE-KMS">DSSE-KMS (Dual-layer)</option>
            <option value="None">None</option>
          </>}
          {provider === 'azure' && <>
            <option value="Microsoft.Storage">Microsoft.Storage (Azure managed)</option>
            <option value="Microsoft.Keyvault">Microsoft.Keyvault (Customer managed)</option>
            <option value="None">None</option>
          </>}
          {provider === 'gcp' && <>
            <option value="Google-managed">Google-managed</option>
            <option value="CMEK">Customer-Managed Encryption Key</option>
            <option value="None">None</option>
          </>}
        </select>
      </div>
    </div>
  );
}

function ServerlessConfig({ config, provider: _provider, onChange }: { config?: Record<string, any>; provider: Provider; onChange: (c: Record<string, any>) => void }) {
  const c = config || {};
  const memoryOptions = ['128MB', '256MB', '512MB', '1GB', '2GB', '4GB', '8GB', '16GB'];
  const timeoutOptions = ['1s', '3s', '10s', '30s', '1m', '5m', '15m'];

  return (
    <div className="flex flex-col gap-3">
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Memory</label>
        <select
          value={c.memory || '512MB'}
          onChange={(e) => onChange({ ...c, memory: e.target.value })}
          className="w-full rounded border px-2 py-1.5 text-xs outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
        >
          {memoryOptions.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Timeout</label>
        <select
          value={c.timeout || '30s'}
          onChange={(e) => onChange({ ...c, timeout: e.target.value })}
          className="w-full rounded border px-2 py-1.5 text-xs outline-none"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
        >
          {timeoutOptions.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Architecture</label>
        <div className="flex gap-1">
          {['x86_64', 'arm64'].map((a) => (
            <button
              key={a}
              onClick={() => onChange({ ...c, architecture: a })}
              className="flex-1 rounded border px-2 py-1 text-[10px] transition"
              style={{
                borderColor: c.architecture === a ? 'var(--border-strong)' : 'var(--border)',
                backgroundColor: c.architecture === a ? 'var(--bg-surface-2)' : 'transparent',
                color: c.architecture === a ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function GenericConfig({ config, tier, onChange }: { config?: Record<string, any>; tier: Tier; onChange: (c: Record<string, any>) => void }) {
  const c = config || {};
  const availability = c.availability || 'single-az';
  const autoscaling = c.autoscaling !== undefined ? c.autoscaling : false;

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>vCPU</label>
          <div className="rounded border px-2 py-1.5 text-xs" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
            {tier === 'small' ? 1 : tier === 'medium' ? 2 : 4}
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Memory</label>
          <div className="rounded border px-2 py-1.5 text-xs" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
            {tier === 'small' ? '2 GB' : tier === 'medium' ? '4 GB' : '16 GB'}
          </div>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Availability</label>
        <div className="flex gap-1">
          <button
            onClick={() => onChange({ ...c, availability: 'single-az' })}
            className="flex-1 rounded border px-2 py-1 text-[10px] transition"
            style={{
              borderColor: availability === 'single-az' ? 'var(--border-strong)' : 'var(--border)',
              backgroundColor: availability === 'single-az' ? 'var(--bg-surface-2)' : 'transparent',
              color: availability === 'single-az' ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            Single AZ
          </button>
          <button
            onClick={() => onChange({ ...c, availability: 'multi-az' })}
            className="flex-1 rounded border px-2 py-1 text-[10px] transition"
            style={{
              borderColor: availability === 'multi-az' ? 'var(--border-strong)' : 'var(--border)',
              backgroundColor: availability === 'multi-az' ? 'var(--bg-surface-2)' : 'transparent',
              color: availability === 'multi-az' ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            Multi AZ
          </button>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Auto Scaling</label>
        <div className="flex gap-1">
          <button
            onClick={() => onChange({ ...c, autoscaling: true })}
            className="flex-1 rounded border px-2 py-1 text-[10px] transition"
            style={{
              borderColor: autoscaling === true ? 'var(--border-strong)' : 'var(--border)',
              backgroundColor: autoscaling === true ? 'var(--bg-surface-2)' : 'transparent',
              color: autoscaling === true ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            On
          </button>
          <button
            onClick={() => onChange({ ...c, autoscaling: false })}
            className="flex-1 rounded border px-2 py-1 text-[10px] transition"
            style={{
              borderColor: autoscaling === false ? 'var(--border-strong)' : 'var(--border)',
              backgroundColor: autoscaling === false ? 'var(--bg-surface-2)' : 'transparent',
              color: autoscaling === false ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            Off
          </button>
        </div>
      </div>
    </div>
  );
}

function ServiceConfig({ serviceName, provider, tier, config, onChange }: {
  serviceName?: string;
  provider: Provider;
  tier: Tier;
  config?: Record<string, any>;
  onChange: (c: Record<string, any>) => void;
}) {
  const type = getConfigType(serviceName, provider);
  switch (type) {
    case 'instance': return <InstanceConfig config={config} provider={provider} onChange={onChange} />;
    case 'database': return <DatabaseConfig config={config} provider={provider} onChange={onChange} />;
    case 'storage': return <StorageConfig config={config} provider={provider} onChange={onChange} />;
    case 'serverless': return <ServerlessConfig config={config} provider={provider} onChange={onChange} />;
    default: return <GenericConfig config={config} tier={tier} onChange={onChange} />;
  }
}

// ─── Main Component ─────────────────────────────────────────────

export default function NodeInspector() {
  const { nodes, updateNodeData, removeNode } = useGraphStore();
  const { selectedNodeId, deselectNode } = useWorkspaceLayout();
  const [explanation, setExplanation] = useState('');
  const [explaining, setExplaining] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'config' | 'notes'>('general');
  const [regions, setRegions] = useState<ProviderRegion[]>([]);
  const [availableServices, setAvailableServices] = useState<any[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const node = nodes.find((n) => n.id === selectedNodeId);

  // Load regions and services from cloudApi on node change
  useEffect(() => {
    if (node) {
      const fetchRegions = node.data.serviceName
        ? getSupportedRegions(node.data.serviceName)
        : getRegions(node.data.provider as Provider);

      fetchRegions
        .then((regs) => {
          setRegions(regs);
          if (regs.length > 0 && (!node.data.region || !regs.some(r => r.id === node.data.region))) {
            updateNodeData(node.id, { region: regs[0].id });
          }
        })
        .catch(err => console.error('[NodeInspector] Failed to fetch regions:', err));
      
      getServices(node.data.provider as Provider, normalizeCategory(node.data.category) as Category)
        .then(setAvailableServices)
        .catch(err => console.error('[NodeInspector] Failed to fetch services:', err));
    }
  }, [node?.data.provider, node?.data.category, node?.data.serviceName]);

  if (!node) return null;

  const handleClose = () => {
    deselectNode();
    useGraphStore.getState().setSelectedNodeId(null);
  };

  const handleExplain = async () => {
    setExplaining(true);
    try {
      const res = await api.explainNode(node.data.category, node.data.provider, node.data.tier, node.data.label);
      setExplanation(res.explanation);
    } catch (err: any) {
      console.error('[NodeInspector] explainNode error:', err.message || err);
      setExplanation('This service provides managed infrastructure for your architecture. It is selected based on common patterns for this category.');
    } finally {
      setExplaining(false);
    }
  };

  const tabs = [
    { id: 'general' as const, label: 'General' },
    { id: 'config' as const, label: 'Configuration' },
    { id: 'notes' as const, label: 'Notes' },
  ];

  const configType = getConfigType(node.data.serviceName, node.data.provider);
  const configTypeLabel = {
    instance: 'Compute Instance',
    database: 'Database',
    storage: 'Storage',
    serverless: 'Serverless',
    generic: 'General',
  }[configType];

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-1)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: PROVIDER_COLOR[node.data.provider] }} />
          <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{node.data.label}</div>
          <span className="rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase" style={{ backgroundColor: `${PROVIDER_COLOR[node.data.provider]}15`, color: PROVIDER_COLOR[node.data.provider] }}>
            {node.data.provider}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => { removeNode(node.id); handleClose(); }}
            className="rounded p-1 transition"
            style={{ color: 'var(--status-danger)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--status-danger-bg)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            title="Delete"
          >
            <Trash2 size={12} />
          </button>
          <button
            onClick={handleClose}
            className="rounded p-1 transition"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <X size={12} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 px-2 py-1.5" style={{ borderBottom: '1px solid var(--border)' }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className="rounded px-2 py-1 text-[10px] font-semibold uppercase tracking-wider transition"
            style={{
              color: activeTab === t.id ? 'var(--accent-primary)' : 'var(--text-muted)',
              backgroundColor: activeTab === t.id ? 'var(--accent-primary-bg)' : 'transparent',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3">

        {activeTab === 'general' && (
          <div className="flex flex-col gap-4">
            {/* Name */}
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Name</label>
              <input
                value={node.data.label}
                onChange={(e) => updateNodeData(node.id, { label: e.target.value })}
                className="w-full rounded border px-2 py-1.5 text-xs outline-none"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
              />
            </div>

            {/* Description */}
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Description</label>
              <textarea
                value={node.data.config?.description || ''}
                onChange={(e) => updateNodeData(node.id, { config: { ...node.data.config, description: e.target.value } })}
                placeholder="Add a description..."
                className="w-full rounded border px-2 py-1.5 text-xs outline-none resize-none"
                rows={3}
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
              />
            </div>

            {/* Provider */}
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Provider</label>
              <div className="flex items-center">
                <span
                  className="rounded px-2.5 py-1 text-xs font-semibold uppercase tracking-wider"
                  style={{
                    backgroundColor: `${PROVIDER_COLOR[node.data.provider]}15`,
                    color: PROVIDER_COLOR[node.data.provider],
                    border: `1px solid ${PROVIDER_COLOR[node.data.provider]}`
                  }}
                >
                  {node.data.provider}
                </span>
              </div>
            </div>

            {/* Region */}
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Region</label>
              <select
                value={node.data.region || regions[0]?.id || 'us-east-1'}
                onChange={(e) => updateNodeData(node.id, { region: e.target.value })}
                className="w-full rounded border px-2 py-1.5 text-xs outline-none"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id} style={{ backgroundColor: 'var(--bg-surface-1)' }}>
                    {r.displayName || r.id}
                  </option>
                ))}
              </select>
              {(() => {
                const selectedService = availableServices.find((s: any) => s.id === node.data.serviceName);
                const currentRegion = node.data.region || regions[0]?.id || 'us-east-1';
                const isRegionUnsupported = selectedService && selectedService.supportsRegions && !selectedService.supportsRegions.includes(currentRegion);
                return isRegionUnsupported ? (
                  <div className="mt-1.5 text-[10px] font-semibold" style={{ color: 'var(--status-danger)' }}>
                    Service unavailable in selected region. Choose another region.
                  </div>
                ) : null;
              })()}
            </div>

            {/* Service Selection Cards */}
            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Service Type
              </label>
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1 border rounded p-2" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)' }}>
                {availableServices.length === 0 ? (
                  <div className="text-[10px] text-center py-2" style={{ color: 'var(--text-muted)' }}>
                    No services available for this provider + category.
                  </div>
                ) : (
                  availableServices.map((svc: any) => {
                    const isSelected = node.data.serviceName === svc.id;
                    const borderCol = isSelected ? 'var(--accent-primary)' : 'var(--border)';
                    const bgCol = isSelected ? 'var(--accent-primary-bg)' : 'var(--bg-page)';
                    return (
                      <button
                        key={svc.id}
                        onClick={() => updateNodeData(node.id, { serviceName: svc.id, label: svc.displayName })}
                        className="flex flex-col text-left rounded-lg border p-2 transition outline-none"
                        style={{ borderColor: borderCol, backgroundColor: bgCol }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                            {svc.displayName}
                          </span>
                          {svc.serverless && (
                            <span className="text-[8px] px-1 py-0.2 rounded font-semibold" style={{ backgroundColor: 'var(--status-good-bg)', color: 'var(--status-good)' }}>
                              Serverless
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {svc.description}
                        </span>
                        <div className="flex items-center gap-1.5 mt-1 text-[8px] font-semibold uppercase tracking-wider">
                          <span className="rounded px-1 py-0.2" style={{ backgroundColor: 'var(--bg-surface-2)', color: 'var(--text-secondary)' }}>
                            {svc.pricingStrategy}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Delete Option */}
            <div className="border-t pt-4 mt-2" style={{ borderColor: 'var(--border)' }}>
              <button
                onClick={() => {
                  if (confirmDelete) {
                    removeNode(node.id);
                    handleClose();
                  } else {
                    setConfirmDelete(true);
                    setTimeout(() => setConfirmDelete(false), 3000);
                  }
                }}
                className="w-full rounded border py-2 text-xs font-semibold transition"
                style={{
                  borderColor: 'var(--status-danger)',
                  backgroundColor: confirmDelete ? 'var(--status-danger-bg)' : 'transparent',
                  color: 'var(--status-danger)',
                }}
              >
                {confirmDelete ? 'Click again to confirm delete' : 'Delete Service Node'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'config' && (
          <div className="flex flex-col gap-4">
            {/* Service Configuration Badge & Fields */}
            {node.data.serviceName && (
              <div className="pt-1">
                <div className="flex items-center gap-1.5 mb-3">
                  <div className="rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase" style={{ backgroundColor: 'var(--bg-surface-2)', color: 'var(--accent-primary)' }}>
                    {configTypeLabel}
                  </div>
                  <span className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>
                    {node.data.serviceName}
                  </span>
                </div>

                {/* Tier */}
                <div className="mb-4">
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Tier</label>
                  <div className="flex gap-1">
                    {TIERS.map((t) => (
                      <button
                        key={t}
                        onClick={() => updateNodeData(node.id, { tier: t })}
                        className="flex-1 rounded border px-2 py-1.5 text-[10px] capitalize transition"
                        style={{
                          borderColor: node.data.tier === t ? 'var(--border-strong)' : 'var(--border)',
                          backgroundColor: node.data.tier === t ? 'var(--bg-surface-2)' : 'transparent',
                          color: node.data.tier === t ? 'var(--text-primary)' : 'var(--text-muted)',
                        }}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dynamic Configuration fields */}
                <div className="mb-4">
                  <ServiceConfig
                    serviceName={node.data.serviceName}
                    provider={node.data.provider}
                    tier={node.data.tier}
                    config={node.data.config}
                    onChange={(newConfig) => updateNodeData(node.id, { config: newConfig })}
                  />
                </div>
              </div>
            )}

            {/* Pricing Section (Equal visual weight Monthly & Hourly) */}
            <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <div className="rounded border p-3" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)' }}>
                <div className="text-[10px] font-semibold uppercase tracking-wider mb-2.5" style={{ color: 'var(--text-muted)' }}>Pricing Details</div>
                <div className="flex gap-4 items-center">
                  <div className="flex flex-col">
                    <span className="text-[28px] font-bold leading-none" style={{ color: 'var(--text-primary)' }}>
                      ${node.data.monthlyCost?.toFixed(2) ?? '0.00'}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider mt-1.5" style={{ color: 'var(--text-muted)' }}>Monthly</span>
                  </div>
                  <div className="flex flex-col border-l pl-4" style={{ borderColor: 'var(--border)' }}>
                    <span className="text-[18px] font-bold leading-none" style={{ color: 'var(--text-primary)' }}>
                      ${((node.data.monthlyCost ?? 0) / 730).toFixed(3)}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider mt-2.5" style={{ color: 'var(--text-muted)' }}>Hourly</span>
                  </div>
                </div>
                {(() => {
                  const selectedService = availableServices.find((s: any) => s.id === node.data.serviceName);
                  const currentRegion = node.data.region || regions[0]?.id || 'us-east-1';
                  const isRegionUnsupported = selectedService && selectedService.supportsRegions && !selectedService.supportsRegions.includes(currentRegion);
                  return isRegionUnsupported ? (
                    <div className="mt-2.5 text-[10px] font-semibold" style={{ color: 'var(--status-danger)' }}>
                      Service unavailable in selected region. Choose another region.
                    </div>
                  ) : (
                    <div className="text-[9px] mt-2" style={{ color: 'var(--text-muted)' }}>
                      Based on cached pricing for {node.data.region || regions[0]?.id || 'us-east-1'}.
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* AI Insights / Why this service */}
            <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <button
                onClick={handleExplain}
                className="flex items-center gap-1.5 rounded border px-3 py-2 text-[10px] transition w-full justify-center"
                style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', backgroundColor: 'transparent' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <Info size={10} />
                {explaining ? 'Analyzing...' : 'Why this service? (AI Insights)'}
              </button>

              {explanation && (
                <div className="rounded border p-2.5 text-[10px] leading-relaxed mt-2" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-page)' }}>
                  {explanation}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Free-form Notes</label>
              <textarea
                value={node.data.notes || ''}
                onChange={(e) => updateNodeData(node.id, { notes: e.target.value })}
                placeholder="Add private architectural notes about this component..."
                className="w-full rounded border px-2.5 py-2 text-xs outline-none resize-y"
                rows={12}
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
