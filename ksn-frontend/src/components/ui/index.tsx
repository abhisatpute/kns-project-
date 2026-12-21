import React from 'react';
import { Loader2 } from 'lucide-react';

// ─── Loading Spinner ──────────────────────────────────────────────────────────
export const Spinner = ({ size = 20 }: { size?: number }) => (
  <Loader2 size={size} className="animate-spin text-accent" />
);

// ─── Loading Page ─────────────────────────────────────────────────────────────
export const PageLoader = () => (
  <div className="flex items-center justify-center h-64 gap-3">
    <Spinner size={24} />
    <span className="text-white/40 text-sm">Loading...</span>
  </div>
);

// ─── Empty State ──────────────────────────────────────────────────────────────
export const EmptyState = ({ icon = '📭', title = 'Nothing here', desc = '' }: {
  icon?: string; title?: string; desc?: string;
}) => (
  <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
    <div className="text-5xl animate-float">{icon}</div>
    <h3 className="font-display font-bold text-lg">{title}</h3>
    {desc && <p className="text-white/40 text-sm max-w-xs">{desc}</p>}
  </div>
);

// ─── Status Badge ─────────────────────────────────────────────────────────────
export const StatusBadge = ({ status }: { status: string }) => {
  const config: Record<string, string> = {
    active: 'tag-active', approved: 'tag-active', in_stock: 'tag-active',
    delivered: 'tag-active', paid: 'tag-active',
    pending: 'tag-pending', processing: 'tag-pending', low_stock: 'tag-pending',
    shipped: 'tag-accent', out_for_delivery: 'tag-accent', confirmed: 'tag-accent',
    cancelled: 'tag-danger', out_of_stock: 'tag-danger', blocked: 'tag-danger', failed: 'tag-danger',
    inactive: 'bg-white/5 text-white/30',
  };
  return (
    <span className={`tag ${config[status] || 'bg-white/5 text-white/30'}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: number;
  sub?: string;
  color?: string;
}
export const StatCard = ({ label, value, icon, trend, sub, color = 'text-accent' }: StatCardProps) => (
  <div className="card">
    <div className="flex justify-between items-start">
      <div>
        <p className="label">{label}</p>
        <p className="stat-value mt-1">{value}</p>
        <div className="flex items-center gap-2 mt-2">
          {trend !== undefined && (
            <span className={`text-xs font-semibold ${trend >= 0 ? 'text-emerald' : 'text-coral'}`}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
          )}
          {sub && <span className="text-white/30 text-xs">{sub}</span>}
        </div>
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color} bg-current/10`}>
        <div className="text-current opacity-100">{icon}</div>
      </div>
    </div>
  </div>
);

// ─── Modal ────────────────────────────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode;
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-bg/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass rounded-2xl p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto animate-fade-up">
        <div className="flex items-center justify-between mb-5">
          <h2 className="section-title">{title}</h2>
          <button onClick={onClose} className="btn-ghost p-2">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ─── Progress Bar ─────────────────────────────────────────────────────────────
export const ProgressBar = ({ value, max, color = 'bg-accent' }: {
  value: number; max: number; color?: string;
}) => {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${pct}%` }} />
    </div>
  );
};

// ─── Pagination ───────────────────────────────────────────────────────────────
export const Pagination = ({ page, pages, onChange }: {
  page: number; pages: number; onChange: (p: number) => void;
}) => (
  <div className="flex items-center justify-center gap-2 mt-4">
    <button onClick={() => onChange(page - 1)} disabled={page <= 1} className="btn-ghost px-3 py-1.5 text-xs disabled:opacity-30">← Prev</button>
    <span className="text-white/40 text-sm">{page} / {pages}</span>
    <button onClick={() => onChange(page + 1)} disabled={page >= pages} className="btn-ghost px-3 py-1.5 text-xs disabled:opacity-30">Next →</button>
  </div>
);

// ─── Price Display ────────────────────────────────────────────────────────────
export const Price = ({ amount, className = '' }: { amount: number; className?: string }) => (
  <span className={`font-mono font-bold ${className}`}>
    ₹{amount.toLocaleString('en-IN')}
  </span>
);
