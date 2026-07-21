import { useState } from 'react';
import { ArrowLeft, Server, HardDrive, Globe, Zap, Database, ChevronDown } from 'lucide-react';
import { NODE_CATEGORY_META } from '../data/mock';
import type { Provider, Tier } from '../types';

const TIERS: { key: Tier; label: string }[] = [
  { key: 'small',  label: 'Small  (t3.small)' },
  { key: 'medium', label: 'Medium (t3.medium)' },
  { key: 'large',  label: 'Large  (m5.xlarge)' },
];

export default function NodeInspector({ nodeId }: { nodeId: string }) {
  const [category] = useState('compute');
  const [tier, setTier] = useState<Tier>('medium');
  const [provider, setProvider] = useState<Provider>('aws');
  const [cost] = useState(Math.floor(Math.random() * 200) + 20);

  const meta = NODE_CATEGORY_META[category];
  const CatIcon = meta?.icon === 'Server' ? Server : meta?.icon === 'Database' ? Database : meta?.icon === 'HardDrive' ? HardDrive : meta?.icon === 'Globe' ? Globe : meta?.icon === 'Zap' ? Zap : Server;

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 h-11 border-b shrink-0" style={{ borderColor: '#262A38' }}>
        <ArrowLeft size={14} className="text-[#5F6480] cursor-pointer hover:text-[#ECEDF2] transition-colors" />
        <span className="text-[12px] font-medium">Node Inspector</span>
      </div>

      <div className="p-4 space-y-5">
        {/* Preview */}
        <div className="rounded-lg p-4 text-center" style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
          <div className="flex justify-center mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: 'rgba(99,102,241,0.15)' }}>
              <CatIcon size={20} className="text-[#6366F1]" />
            </div>
          </div>
          <div className="text-[14px] font-semibold font-['DM_Sans']">App Server</div>
          <div className="text-[11px] mt-1" style={{ color: '#5F6480' }}>Node #{nodeId}</div>
        </div>

        {/* Cost */}
        <div>
          <div className="text-[11px] font-semibold mb-2 tracking-wide" style={{ color: '#5F6480' }}>ESTIMATED COST</div>
          <div className="text-[22px] font-semibold font-['DM_Sans'] tracking-tight" style={{ color: '#34D399' }}>${cost}<span className="text-[12px] font-normal" style={{ color: '#5F6480' }}>/mo</span></div>
        </div>

        {/* Properties */}
        <div>
          <div className="text-[11px] font-semibold mb-3 tracking-wide" style={{ color: '#5F6480' }}>PROPERTIES</div>
          <div className="space-y-3">
            {/* Provider */}
            <div>
              <label className="text-[11px] mb-1.5 block" style={{ color: '#979BB0' }}>Cloud Provider</label>
              <div className="flex gap-1">
                {(['aws', 'azure', 'gcp'] as Provider[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setProvider(p)}
                    className="flex-1 rounded-lg py-1.5 text-[11px] font-medium transition-all"
                    style={{
                      backgroundColor: provider === p ? 'rgba(232,168,56,0.12)' : '#15171F',
                      color: provider === p ? '#E8A838' : '#5F6480',
                      border: provider === p ? '1px solid rgba(232,168,56,0.3)' : '1px solid #262A38',
                    }}
                  >
                    {p.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Tier */}
            <div>
              <label className="text-[11px] mb-1.5 block" style={{ color: '#979BB0' }}>Instance Tier</label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as Tier)}
                className="w-full rounded-lg px-3 py-2 text-[12px] appearance-none cursor-pointer"
                style={{ backgroundColor: '#15171F', border: '1px solid #262A38', color: '#ECEDF2' }}
              >
                {TIERS.map((t) => (
                  <option key={t.key} value={t.key}>{t.label}</option>
                ))}
              </select>
            </div>

            {/* Tags */}
            <div>
              <label className="text-[11px] mb-1.5 block" style={{ color: '#979BB0' }}>Tags</label>
              <div className="flex flex-wrap gap-1.5">
                {['production', 'us-east-1', 'auto-scale'].map((tag) => (
                  <span key={tag} className="chip text-[10px]">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-1.5 pt-2">
          <button className="w-full rounded-lg py-2 text-[12px] font-medium text-white transition" style={{ background: 'linear-gradient(135deg, #D97706, #E8A838)' }}>
            Update Properties
          </button>
          <button className="w-full rounded-lg py-2 text-[12px] font-medium transition" style={{ border: '1px solid #262A38', color: '#DC2626' }}>
            Delete Node
          </button>
        </div>
      </div>
    </div>
  );
}