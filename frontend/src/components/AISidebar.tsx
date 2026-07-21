import React, { useState, useRef, useCallback } from 'react';
import { useGraphStore } from '../graphStore';
import { api, type Finding } from '../api';
import {
  Send,
  Sparkles,
  Loader2,
  AlertTriangle,
  MessageSquare,
  Zap,
  Shield,
  TrendingUp,
  DollarSign,
  Activity,
  Download,
  Wand2,
  ArrowUpRight,
  type LucideIcon,
} from 'lucide-react';

type Tab = 'chat' | 'actions';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  findings?: Finding[];
}

interface AISidebarProps {
  health: number;
  onReviewClick?: () => void;
  onClose?: () => void;
}

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'actions', label: 'Actions', icon: Zap },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
];

const ACTION_ITEMS: { label: string; icon: LucideIcon; color: string; prompt: string }[] = [
  { label: 'Optimize for Cost', icon: DollarSign, color: 'var(--status-good)', prompt: 'Optimize this architecture for lowest cost' },
  { label: 'Improve Reliability', icon: Shield, color: 'var(--accent-primary)', prompt: 'Improve reliability and fault tolerance of this architecture' },
  { label: 'Scale to 1M Users', icon: TrendingUp, color: 'var(--accent-primary)', prompt: 'Scale this architecture to handle 1 million users' },
  { label: 'Security Review', icon: Shield, color: 'var(--status-warning)', prompt: 'Find security risks in this architecture' },
  { label: 'Explain Architecture', icon: MessageSquare, color: 'var(--text-secondary)', prompt: 'Explain this architecture step by step' },
  { label: 'Export Diagram', icon: Download, color: 'var(--text-secondary)', prompt: 'Export this architecture' },
  { label: 'Auto-Optimize All', icon: Wand2, color: 'var(--status-good)', prompt: 'Optimize this architecture for cost, reliability, and performance' },
];

/** Simple markdown renderer for AI responses — renders headings, bullets, numbered lists, bold, and code */
function renderMarkdown(text: string) {
  const lines = text.split('\n');
  const elements: React.JSX.Element[] = [];
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Heading 2 (## )
    if (line.startsWith('## ')) {
      elements.push(
        <div key={key++} className="text-[12px] font-bold mt-3 mb-1" style={{ color: 'var(--text-primary)' }}>
          {line.slice(3)}
        </div>
      );
      continue;
    }

    // Heading 3 (### )
    if (line.startsWith('### ')) {
      elements.push(
        <div key={key++} className="text-[11px] font-semibold mt-2 mb-0.5" style={{ color: 'var(--accent-primary)' }}>
          {line.slice(4)}
        </div>
      );
      continue;
    }

    // Bullet point (• or - )
    if (/^[•\-]\s/.test(line.trim())) {
      elements.push(
        <div key={key++} className="text-[10px] leading-relaxed pl-2 flex gap-1" style={{ color: 'var(--text-secondary)' }}>
          <span style={{ color: 'var(--text-muted)' }}>•</span>
          <span dangerouslySetInnerHTML={{ __html: inlineBold(line.trim().slice(2)) }} />
        </div>
      );
      continue;
    }

    // Numbered list (1. 2. etc.)
    const numberedMatch = line.trim().match(/^(\d+)\.\s(.+)/);
    if (numberedMatch) {
      elements.push(
        <div key={key++} className="text-[10px] leading-relaxed pl-2 flex gap-1.5" style={{ color: 'var(--text-secondary)' }}>
          <span className="font-semibold shrink-0" style={{ color: 'var(--accent-primary)' }}>{numberedMatch[1]}.</span>
          <span dangerouslySetInnerHTML={{ __html: inlineBold(numberedMatch[2]) }} />
        </div>
      );
      continue;
    }

    // Empty line
    if (!line.trim()) {
      elements.push(<div key={key++} className="h-1" />);
      continue;
    }

    // Regular text
    elements.push(
      <div key={key++} className="text-[10px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}
        dangerouslySetInnerHTML={{ __html: inlineBold(line) }}
      />
    );
  }

  return <>{elements}</>;
}

/** Convert **bold** to <strong> */
function inlineBold(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--text-primary)">$1</strong>');
}

export default function AISidebar({ health, onReviewClick, onClose }: AISidebarProps) {
  const [activeTab, setActiveTab] = useState<Tab>('actions');
  const [instruction, setInstruction] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const activeRequestRef = useRef(false); // Guard against duplicate requests
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { toGraph, loadFromGraph } = useGraphStore();

  const scrollToBottom = useCallback(() => {
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  }, []);

  const handleSubmit = useCallback(async (text: string, fromAction = false) => {
    if (!text.trim()) return;
    // Prevent duplicate requests — only one at a time
    if (activeRequestRef.current) return;
    activeRequestRef.current = true;

    // If from action: switch to Chat tab
    if (fromAction) {
      setActiveTab('chat');
    }

    // Add user message immediately
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setLoading(true);
    setError('');
    setInstruction('');
    scrollToBottom();

    try {
      const graph = toGraph();
      const result = await api.instruct(graph.nodes.length ? graph : undefined, text);

      // Add assistant message
      setMessages((prev) => [...prev, { role: 'assistant', content: result.explanation, findings: result.findings }]);
      if (result.graph) loadFromGraph(result.graph);
    } catch (err: any) {
      // Never expose backend JSON or raw status codes to the user (review.md Section 10)
      const raw = err.message || '';
      let friendlyMsg: string;
      if (raw.includes('Failed to fetch') || raw.includes('NetworkError')) {
        friendlyMsg = 'Unable to reach the AI service. Please check that the backend is running.';
      } else if (raw.includes('429')) {
        friendlyMsg = 'Rate limit reached. Please wait a moment and try again.';
      } else if (raw.includes('500') || raw.includes('400')) {
        friendlyMsg = 'Something went wrong processing your request. Please try again.';
      } else if (raw.includes('region_unsupported')) {
        friendlyMsg = 'Automatically switching to a supported region. Please try again.';
      } else {
        friendlyMsg = 'Something went wrong. Please try again.';
      }
      console.error('[AISidebar] API error:', raw);
      setError(friendlyMsg);
    } finally {
      setLoading(false);
      activeRequestRef.current = false;
      scrollToBottom();
    }
  }, [toGraph, loadFromGraph, scrollToBottom]);

  const handleAction = useCallback((prompt: string) => {
    handleSubmit(prompt, true);
  }, [handleSubmit]);

  const statusLabel = health >= 80 ? 'Good' : health >= 60 ? 'Needs attention' : 'Critical';
  const statusColor = health >= 80 ? 'var(--status-good)' : health >= 60 ? 'var(--status-warning)' : 'var(--status-danger)';

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-1)' }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-3 py-2"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <Sparkles size={14} style={{ color: 'var(--accent-primary)' }} />
          <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            AI Assistant
          </div>
          <span
            className="rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase"
            style={{ backgroundColor: 'var(--accent-primary-bg)', color: 'var(--accent-primary)' }}
          >
            BETA
          </span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded p-1 transition text-[11px]"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            title="Close AI Assistant"
          >
            ✕
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b" style={{ borderColor: 'var(--border)' }}>
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition"
              style={{
                color: activeTab === t.id ? 'var(--accent-primary)' : 'var(--text-muted)',
                borderBottom: activeTab === t.id ? '2px solid var(--accent-primary)' : '2px solid transparent',
              }}
            >
              <Icon size={10} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'chat' && (
          <div className="flex flex-col gap-2 px-3 py-2">
            {/* Messages */}
            {messages.map((msg, i) => (
              <div key={i} className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className="rounded-lg px-2.5 py-2 max-w-[95%]"
                  style={{
                    backgroundColor: msg.role === 'user' ? 'var(--accent-primary-bg)' : 'var(--bg-page)',
                    border: `1px solid ${msg.role === 'user' ? 'var(--accent-primary)' : 'var(--border)'}`,
                  }}
                >
                  {msg.role === 'user' ? (
                    <div className="text-[10px]" style={{ color: 'var(--accent-primary)' }}>{msg.content}</div>
                  ) : (
                    <div>{renderMarkdown(msg.content)}</div>
                  )}
                </div>

                {/* Findings inline */}
                {msg.findings && msg.findings.length > 0 && (
                  <div className="flex flex-col gap-1 w-full max-w-[95%]">
                    {msg.findings.map((f, fi) => (
                      <div
                        key={fi}
                        className="rounded border-l-2 px-2 py-1.5 text-[10px]"
                        style={{ borderLeftColor: 'var(--status-warning)', backgroundColor: 'var(--bg-page)' }}
                      >
                        <div className="font-semibold" style={{ color: 'var(--status-warning)' }}>{f.issue}</div>
                        <div style={{ color: 'var(--text-muted)' }}>{f.suggestion}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Loading indicator */}
            {loading && (
              <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg" style={{ backgroundColor: 'var(--bg-page)', border: '1px solid var(--border)' }}>
                <Loader2 size={12} className="animate-spin" style={{ color: 'var(--accent-primary)' }} />
                <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Thinking...</span>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="flex items-start gap-1.5 rounded border px-2 py-1.5 text-[10px]" style={{ borderColor: 'var(--status-danger-bg)', backgroundColor: 'var(--status-danger-bg)', color: 'var(--status-danger)' }}>
                <AlertTriangle size={10} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            {/* Empty state */}
            {messages.length === 0 && !loading && (
              <div className="flex flex-col items-center justify-center gap-2 py-8">
                <MessageSquare size={20} style={{ color: 'var(--text-muted)' }} />
                <div className="text-[10px] text-center" style={{ color: 'var(--text-muted)' }}>
                  Ask about your architecture or use an Action to get started.
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}

        {activeTab === 'actions' && (
          <div className="p-2">
            <div className="mb-2 text-[9px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Quick Actions
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ACTION_ITEMS.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    onClick={() => handleAction(action.prompt)}
                    disabled={loading}
                    className="flex flex-col items-start gap-1.5 rounded-lg border p-3 text-left transition disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)' }}
                    onMouseEnter={(e) => {
                      if (!loading) {
                        e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)';
                        e.currentTarget.style.borderColor = 'var(--border-strong)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-page)';
                      e.currentTarget.style.borderColor = 'var(--border)';
                    }}
                  >
                    <div className="flex items-center justify-between w-full">
                      <Icon size={14} style={{ color: action.color }} />
                      <ArrowUpRight size={10} style={{ color: 'var(--text-muted)' }} />
                    </div>
                    <div className="text-[11px] font-medium" style={{ color: 'var(--text-primary)' }}>
                      {action.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Chat input - always visible for quick access */}
      <div className="flex flex-col gap-1 border-t px-3 py-2" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-1">
          <input
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !loading && handleSubmit(instruction)}
            placeholder={loading ? 'AI is thinking...' : 'Ask AI about your architecture...'}
            disabled={loading}
            className="flex-1 rounded border px-2.5 py-1.5 text-[11px] outline-none disabled:opacity-50"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-page)',
              color: 'var(--text-primary)',
            }}
          />
          <button
            onClick={() => handleSubmit(instruction)}
            disabled={loading || !instruction.trim()}
            className="rounded border px-2 py-1.5 transition disabled:opacity-50"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-page)', color: 'var(--text-muted)' }}
            onMouseEnter={(e) => {
              if (!e.currentTarget.disabled) e.currentTarget.style.color = 'var(--text-primary)';
            }}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            {loading ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
          </button>
        </div>
      </div>

      {/* Compact health summary — Section 4: only compact summary, no dimension bars */}
      <div className="border-t px-3 py-2" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity size={10} style={{ color: statusColor }} />
            <span className="text-[10px] font-semibold" style={{ color: statusColor }}>{health}</span>
            <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{statusLabel}</span>
          </div>
          <button
            onClick={onReviewClick}
            className="text-[9px] transition"
            style={{ color: 'var(--accent-primary)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent-primary-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--accent-primary)')}
          >
            Full report →
          </button>
        </div>
      </div>
    </div>
  );
}
