import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit2, Trash2, BarChart2, Eye, EyeOff,
  X, GripVertical, Upload, ChevronDown, ChevronUp,
  TrendingUp, ShoppingBag, DollarSign, Star,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import {
  useCombos,
  useProducts,
  useCreateCombo,
  useUpdateCombo,
  useDeleteCombo
} from '@/hooks/useQueries';
import { PageLoader, Price, Modal, EmptyState } from '@/components/ui';
import type { Combo, Product } from '@/types';



// ─── Mock analytics data per combo ───────────────────────────────────────────
const mockTrend = () =>
  Array.from({ length: 7 }, (_, i) => ({
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
    sold: Math.floor(Math.random() * 30 + 5),
    revenue: Math.floor(Math.random() * 20000 + 5000),
  }));

const EVENT_TYPES = ['regular', 'festive', 'seasonal', 'clearance', 'exclusive'];
const EVENT_EMOJIS: Record<string, string> = {
  regular: '🎁', festive: '🪔', seasonal: '🌿', clearance: '🏷️', exclusive: '⭐',
};
const EVENT_COLORS: Record<string, string> = {
  regular: '#00d4ff', festive: '#f5c518', seasonal: '#00e5a0',
  clearance: '#ff6b6b', exclusive: '#b388ff',
};

// ─── Combo Card ───────────────────────────────────────────────────────────────
const ComboCard = ({
  combo, onEdit, onDelete, onToggle, onAnalytics,
}: {
  combo: Combo;
  onEdit: (c: Combo) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string, active: boolean) => void;
  onAnalytics: (c: Combo) => void;
}) => {
  const color = EVENT_COLORS[combo.eventType] || '#00d4ff';
  const emoji = EVENT_EMOJIS[combo.eventType] || '🎁';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1"
      style={{ borderColor: combo.isActive ? `${color}22` : 'rgba(255,255,255,0.04)' }}
    >
      {/* Top banner strip */}
      <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${color}, ${color}44)` }} />

      <div className="p-5 flex flex-col flex-1">
        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <div className="text-4xl">{emoji}</div>
          <div className="flex items-center gap-1.5">
            <span
              className="tag text-[10px]"
              style={{ background: `${color}18`, color }}
            >
              {combo.eventType}
            </span>
            {combo.isFeatured && (
              <span className="tag tag-accent text-[10px]">Featured</span>
            )}
          </div>
        </div>

        <h3 className="font-display font-bold text-base leading-snug mb-1">{combo.name}</h3>
        {combo.description && (
          <p className="text-white/30 text-xs mb-3 line-clamp-2">{combo.description}</p>
        )}

        {/* Items count */}
        <div className="flex items-center gap-1.5 mb-4">
          <ShoppingBag size={12} className="text-white/30" />
          <span className="text-xs text-white/30">{combo.items?.length || 0} products</span>
          {combo.allowCustomization && (
            <span className="text-[10px] bg-white/[0.04] text-white/30 px-1.5 py-0.5 rounded-full ml-1">
              customizable
            </span>
          )}
        </div>

        {/* Pricing */}
        <div className="bg-white/[0.03] rounded-xl p-3 mb-4">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs text-white/30">Base Price</span>
            <span className="font-mono text-xs line-through text-white/20">
              ₹{combo.pricing?.basePrice?.toLocaleString() || '—'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold" style={{ color }}>Combo Price</span>
            <Price amount={combo.pricing?.comboPrice || 0} className="text-base" />
          </div>
          <div className="flex justify-between items-center mt-1.5">
            <span className="text-xs text-emerald">Savings</span>
            <span className="text-xs font-semibold text-emerald">
              ₹{combo.pricing?.savingsAmount?.toLocaleString() || 0} ({combo.pricing?.savingsPercent || 0}% off)
            </span>
          </div>
        </div>

        {/* Analytics mini row */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { label: 'Views', value: combo.analytics?.views || 0, icon: '👁' },
            { label: 'Sold', value: combo.analytics?.sold || 0, icon: '📦' },
            { label: 'Revenue', value: `₹${((combo.analytics?.revenue || 0) / 1000).toFixed(1)}K`, icon: '💰' },
          ].map(s => (
            <div key={s.label} className="bg-white/[0.03] rounded-lg p-2 text-center">
              <div className="text-sm mb-0.5">{s.icon}</div>
              <div className="font-mono text-xs font-bold">{s.value}</div>
              <div className="text-[9px] text-white/30">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Validity */}
        {(combo.validFrom || combo.validUntil) && (
          <div className="text-[10px] text-white/30 mb-3">
            {combo.validFrom && `From ${new Date(combo.validFrom).toLocaleDateString()}`}
            {combo.validFrom && combo.validUntil && ' · '}
            {combo.validUntil && `Until ${new Date(combo.validUntil).toLocaleDateString()}`}
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto flex gap-2">
          <button
            onClick={() => onEdit(combo)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-white/[0.04] text-white/60 hover:bg-white/[0.08] hover:text-white transition-all"
          >
            <Edit2 size={12} /> Edit
          </button>
          <button
            onClick={() => onAnalytics(combo)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all"
            style={{ background: `${color}18`, color }}
          >
            <BarChart2 size={12} /> Analytics
          </button>
          <button
            onClick={() => onToggle(combo._id, !combo.isActive)}
            className={`p-2 rounded-lg transition-all ${combo.isActive ? 'bg-emerald/10 text-emerald hover:bg-coral/10 hover:text-coral' : 'bg-white/[0.04] text-white/30 hover:bg-emerald/10 hover:text-emerald'}`}
            title={combo.isActive ? 'Deactivate' : 'Activate'}
          >
            {combo.isActive ? <Eye size={13} /> : <EyeOff size={13} />}
          </button>
          <button
            onClick={() => onDelete(combo._id)}
            className="p-2 rounded-lg bg-coral/10 text-coral hover:bg-coral/20 transition-all"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// ─── Analytics Modal ──────────────────────────────────────────────────────────
const AnalyticsModal = ({ combo, onClose }: { combo: Combo; onClose: () => void }) => {
  const trendData = mockTrend();
  const color = EVENT_COLORS[combo.eventType] || '#00d4ff';

  return (
    <Modal open onClose={onClose} title={`Analytics — ${combo.name}`}>
      <div className="flex flex-col gap-5">
        {/* KPI row */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Total Views', value: combo.analytics?.views || 0, icon: <Eye size={14} />, color: '#00d4ff' },
            { label: 'Added to Cart', value: combo.analytics?.addedToCart || 0, icon: <ShoppingBag size={14} />, color: '#f5c518' },
            { label: 'Total Sold', value: combo.analytics?.sold || 0, icon: <TrendingUp size={14} />, color: '#00e5a0' },
            { label: 'Revenue', value: `₹${((combo.analytics?.revenue || 0) / 1000).toFixed(1)}K`, icon: <DollarSign size={14} />, color: '#b388ff' },
          ].map(k => (
            <div key={k.label} className="bg-white/[0.03] rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2" style={{ color: k.color }}>
                {k.icon}
                <span className="text-[10px] uppercase tracking-widest text-white/30">{k.label}</span>
              </div>
              <div className="font-display font-bold text-xl">{k.value}</div>
            </div>
          ))}
        </div>

        {/* Revenue trend */}
        <div>
          <div className="text-xs text-white/30 uppercase tracking-widest mb-3">Weekly Revenue (₹)</div>
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fill: '#6b7fa3', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7fa3', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#0d1421', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, fontSize: 11 }}
                formatter={(v: number) => [`₹${v.toLocaleString()}`, 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke={color} fill="url(#areaGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Units sold bar */}
        <div>
          <div className="text-xs text-white/30 uppercase tracking-widest mb-3">Units Sold / Day</div>
          <ResponsiveContainer width="100%" height={100}>
            <BarChart data={trendData} barSize={18}>
              <XAxis dataKey="day" tick={{ fill: '#6b7fa3', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#0d1421', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, fontSize: 11 }}
              />
              <Bar dataKey="sold" fill={color} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Conversion */}
        <div className="bg-white/[0.03] rounded-xl p-4">
          <div className="text-xs text-white/30 uppercase tracking-widest mb-3">Conversion Funnel</div>
          {[
            { label: 'Views → Cart', value: combo.analytics?.views ? Math.round((combo.analytics.addedToCart / combo.analytics.views) * 100) : 0 },
            { label: 'Cart → Sold', value: combo.analytics?.addedToCart ? Math.round((combo.analytics.sold / combo.analytics.addedToCart) * 100) : 0 },
          ].map(f => (
            <div key={f.label} className="mb-3 last:mb-0">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-white/40">{f.label}</span>
                <span className="font-mono font-semibold" style={{ color }}>{f.value}%</span>
              </div>
              <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${f.value}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ background: color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
};

// ─── Combo Form Modal ─────────────────────────────────────────────────────────
const ComboFormModal = ({
  combo, onClose, products,
}: {
  combo: Combo | null; onClose: () => void; products: Product[];
}) => {
  const isEdit = !!combo;
  const [form, setForm] = useState({
    name: combo?.name || '',
    description: combo?.description || '',
    eventType: combo?.eventType || 'regular',
    basePrice: combo?.pricing?.basePrice || '',
    comboPrice: combo?.pricing?.comboPrice || '',
    allowCustomization: combo?.allowCustomization ?? true,
    isFeatured: combo?.isFeatured ?? false,
    validFrom: combo?.validFrom?.slice(0, 10) || '',
    validUntil: combo?.validUntil?.slice(0, 10) || '',
  });

  const [selectedProducts, setSelectedProducts] = useState<{ product: Product; qty: number; isRemovable: boolean }[]>(
    combo?.items?.map(i => ({ product: i.product as Product, qty: i.quantity, isRemovable: i.isRemovable })) || []
  );
  const [productSearch, setProductSearch] = useState('');

  const filteredProducts = products.filter(
    p => p.name.toLowerCase().includes(productSearch.toLowerCase()) &&
      !selectedProducts.find(s => s.product._id === p._id)
  );

  const addProduct = (p: Product) =>
    setSelectedProducts(prev => [...prev, { product: p, qty: 1, isRemovable: true }]);

  const removeProduct = (id: string) =>
    setSelectedProducts(prev => prev.filter(s => s.product._id !== id));

  const savings = Number(form.basePrice) - Number(form.comboPrice);
  const savingsPct = form.basePrice ? Math.round((savings / Number(form.basePrice)) * 100) : 0;

 const createCombo = useCreateCombo();
const updateCombo = useUpdateCombo();

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const formData = new FormData();

  formData.append("name", form.name);
  formData.append("description", form.description);
  formData.append("eventType", form.eventType);

  // pricing (nested fields)
  formData.append("pricing[basePrice]", String(form.basePrice));
  formData.append("pricing[comboPrice]", String(form.comboPrice));

  formData.append("allowCustomization", String(form.allowCustomization));
  formData.append("isFeatured", String(form.isFeatured));

  if (form.validFrom) formData.append("validFrom", form.validFrom);
  if (form.validUntil) formData.append("validUntil", form.validUntil);

  // send items correctly
  selectedProducts.forEach((p, index) => {
    formData.append(`items[${index}][product]`, p.product._id);
    formData.append(`items[${index}][quantity]`, String(p.qty));
    formData.append(`items[${index}][isRemovable]`, String(p.isRemovable));
  });

  try {
    if (isEdit && combo) {
      await updateCombo.mutateAsync({
        id: combo._id,
        data: formData
      });
    } else {
      await createCombo.mutateAsync(formData);
    }

    onClose();
  } catch (error) {
    console.error("Combo save failed", error);
  }
};

 

  return (
    <Modal open onClose={onClose} title={isEdit ? 'Edit Combo' : 'Create New Combo'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Name + type */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Combo Name</label>
            <input className="input" value={form.name} required
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Starter Kitchen Bundle" />
          </div>
          <div>
            <label className="label">Event Type</label>
            <select className="input" value={form.eventType}
              onChange={e => setForm({ ...form, eventType: e.target.value })}>
              {EVENT_TYPES.map(t => (
                <option key={t} value={t}>{EVENT_EMOJIS[t]} {t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Description</label>
          <textarea className="input resize-none" rows={2} value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            placeholder="Describe what's in this combo..." />
        </div>

        {/* Banner upload */}
        <div>
          <label className="label">Banner Image</label>
          <div className="border-2 border-dashed border-white/[0.06] rounded-xl p-5 flex flex-col items-center gap-2 cursor-pointer hover:border-accent/30 hover:bg-accent/[0.03] transition-all">
            <Upload size={18} className="text-white/20" />
            <span className="text-xs text-white/30">Drop banner image here or click to browse</span>
            <span className="text-[10px] text-white/20">Recommended: 1200 × 400px</span>
          </div>
        </div>

        {/* Pricing */}
        <div>
          <label className="label">Pricing</label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <input className="input" type="number" placeholder="Base Price (MRP total)"
                value={form.basePrice} onChange={e => setForm({ ...form, basePrice: e.target.value })} />
              <div className="text-[10px] text-white/20 mt-1 ml-1">Sum of all item MRPs</div>
            </div>
            <div>
              <input className="input" type="number" placeholder="Combo Price (discounted)"
                value={form.comboPrice} onChange={e => setForm({ ...form, comboPrice: e.target.value })} />
              <div className="text-[10px] text-white/20 mt-1 ml-1">What customer pays</div>
            </div>
          </div>
          {savings > 0 && (
            <div className="mt-2 text-xs text-emerald flex items-center gap-1.5">
              <Star size={11} /> Customer saves ₹{savings.toLocaleString()} ({savingsPct}% off)
            </div>
          )}
        </div>

        {/* Validity */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Valid From</label>
            <input className="input" type="date" value={form.validFrom}
              onChange={e => setForm({ ...form, validFrom: e.target.value })} />
          </div>
          <div>
            <label className="label">Valid Until</label>
            <input className="input" type="date" value={form.validUntil}
              onChange={e => setForm({ ...form, validUntil: e.target.value })} />
          </div>
        </div>

        {/* Toggles */}
        <div className="flex gap-4">
          {[
            { label: 'Allow Customization', key: 'allowCustomization' as const },
            { label: 'Mark as Featured', key: 'isFeatured' as const },
          ].map(t => (
            <label key={t.key} className="flex items-center gap-2 cursor-pointer">
              <div
                onClick={() => setForm({ ...form, [t.key]: !form[t.key] })}
                className={`w-9 h-5 rounded-full transition-all relative ${form[t.key] ? 'bg-accent' : 'bg-white/10'}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${form[t.key] ? 'left-4' : 'left-0.5'}`} />
              </div>
              <span className="text-xs text-white/50">{t.label}</span>
            </label>
          ))}
        </div>

        {/* Product picker */}
        <div>
          <label className="label">Products in Combo ({selectedProducts.length} selected)</label>
          <div className="border border-white/[0.06] rounded-xl overflow-hidden">
            {/* Selected products */}
            {selectedProducts.length > 0 && (
              <div className="p-3 flex flex-col gap-2 border-b border-white/[0.06] max-h-40 overflow-y-auto">
                {selectedProducts.map((s, i) => (
                  <div key={s.product._id} className="flex items-center gap-2 bg-white/[0.03] rounded-lg px-3 py-2">
                    <GripVertical size={12} className="text-white/20 flex-shrink-0" />
                    <span className="text-xs flex-1 font-medium">{s.product.name}</span>
                    <Price amount={s.product.prices.retail} className="text-xs text-white/30 font-normal" />
                    <input
                      type="number" min={1} value={s.qty}
                      onChange={e => setSelectedProducts(prev => prev.map((p, j) => j === i ? { ...p, qty: Number(e.target.value) } : p))}
                      className="w-12 text-center text-xs bg-white/[0.06] border-0 rounded-lg py-1"
                    />
                    <button type="button" onClick={() => removeProduct(s.product._id)}
                      className="text-white/20 hover:text-coral transition-colors">
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {/* Product search & add */}
            <div className="p-3">
              <input className="input text-xs py-2" placeholder="Search products to add..."
                value={productSearch} onChange={e => setProductSearch(e.target.value)} />
              <div className="mt-2 flex flex-col gap-1 max-h-32 overflow-y-auto">
                {filteredProducts.slice(0, 8).map(p => (
                  <button key={p._id} type="button" onClick={() => addProduct(p)}
                    className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-accent/10 text-left transition-all group">
                    <span className="text-xs text-white/60 group-hover:text-white">{p.name}</span>
                    <span className="text-[10px] text-accent opacity-0 group-hover:opacity-100">+ Add</span>
                  </button>
                ))}
                {filteredProducts.length === 0 && (
                  <div className="text-xs text-white/20 text-center py-2">No more products to add</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
          <button type="submit"  className="btn-primary flex-1">
            {isEdit ? 'Update Combo' : 'Create Combo'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Main Admin Combos Page ───────────────────────────────────────────────────
export const AdminCombos = () => {
  const { data: combosData, isLoading } = useCombos({});
  const { data: productsData } = useProducts({ limit: 100 });

  const [showForm, setShowForm] = useState(false);
  const [editCombo, setEditCombo] = useState<Combo | null>(null);
  const [analyticsCombo, setAnalyticsCombo] = useState<Combo | null>(null);
  const [filterType, setFilterType] = useState('');
  const [filterActive, setFilterActive] = useState('');

  const combos: Combo[] = combosData?.data || [];
  const products: Product[] = productsData?.data || [];

  const filtered = combos.filter(c => {
    if (filterType && c.eventType !== filterType) return false;
    if (filterActive === 'active' && !c.isActive) return false;
    if (filterActive === 'inactive' && c.isActive) return false;
    return true;
  });

const deleteCombo = useDeleteCombo();

const handleDelete = (id: string) => {
  if (window.confirm('Delete this combo?')) {
    deleteCombo.mutate(id);
  }
};

const updateCombo = useUpdateCombo();

const handleToggle = (id: string, active: boolean) => {
  updateCombo.mutate({
    id,
    data: { isActive: active }
  });
};
  // Summary stats
  const totalSold = combos.reduce((s, c) => s + (c.analytics?.sold || 0), 0);
  const totalRevenue = combos.reduce((s, c) => s + (c.analytics?.revenue || 0), 0);
  const totalViews = combos.reduce((s, c) => s + (c.analytics?.views || 0), 0);
  console.log("Combos data:", combosData);
  console.log("Combos array:", combos);
  return (
    <div className="flex flex-col gap-6 animate-fade-up">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-display font-bold text-xl">Combos & Bundles</h1>
          <p className="text-white/30 text-sm mt-0.5">Create and manage product bundles</p>
        </div>
        <button onClick={() => { setEditCombo(null); setShowForm(true); }}
          className="btn-primary flex items-center gap-2">
          <Plus size={15} /> New Combo
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Combos', value: combos.length, color: 'text-accent', bg: 'bg-accent/10' },
          { label: 'Total Sold', value: totalSold, color: 'text-emerald', bg: 'bg-emerald/10' },
          { label: 'Total Revenue', value: `₹${(totalRevenue / 1000).toFixed(1)}K`, color: 'text-gold', bg: 'bg-gold/10' },
          { label: 'Total Views', value: totalViews.toLocaleString(), color: 'text-purple', bg: 'bg-purple/10' },
        ].map(s => (
          <div key={s.label} className="glass p-4">
            <div className="label mb-1">{s.label}</div>
            <div className={`font-display font-extrabold text-2xl ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 items-center">
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilterType('')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${!filterType ? 'bg-accent text-bg' : 'bg-white/[0.04] text-white/40 hover:bg-white/[0.07]'}`}>
            All Types
          </button>
          {EVENT_TYPES.map(t => (
            <button key={t} onClick={() => setFilterType(filterType === t ? '' : t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filterType === t ? 'text-bg' : 'bg-white/[0.04] text-white/40 hover:bg-white/[0.07]'}`}
              style={filterType === t ? { background: EVENT_COLORS[t] } : {}}>
              {EVENT_EMOJIS[t]} {t}
            </button>
          ))}
        </div>
        <div className="ml-auto">
          <select className="input w-36 py-1.5 text-xs" value={filterActive}
            onChange={e => setFilterActive(e.target.value)}>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {isLoading ? <PageLoader /> : filtered.length === 0 ? (
        <EmptyState icon="🎁" title="No combos yet" desc="Create your first product bundle to get started." />
      ) : (
        <motion.div layout className="grid grid-cols-3 gap-5">
          <AnimatePresence>
            {filtered.map(combo => (
              <ComboCard
                key={combo._id}
                combo={combo}
                onEdit={c => { setEditCombo(c); setShowForm(true); }}
                onDelete={handleDelete}
                onToggle={handleToggle}
                onAnalytics={c => setAnalyticsCombo(c)}
              />
            ))}
          </AnimatePresence>

          {/* Add new card */}
          <motion.div
            layout
            onClick={() => { setEditCombo(null); setShowForm(true); }}
            className="border-2 border-dashed border-white/[0.06] rounded-2xl flex flex-col items-center justify-center gap-3 cursor-pointer min-h-[260px] transition-all hover:border-accent/30 hover:bg-accent/[0.03]"
            whileHover={{ scale: 1.01 }}
          >
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
              <Plus size={22} className="text-accent" />
            </div>
            <div className="text-sm text-white/30 text-center">
              <div className="font-semibold text-white/50 mb-1">Create New Combo</div>
              Bundle products with exclusive pricing
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Form modal */}
      {showForm && (
        <ComboFormModal
          combo={editCombo}
          onClose={() => setShowForm(false)}
          products={products}
        />
      )}

      {/* Analytics modal */}
      {analyticsCombo && (
        <AnalyticsModal combo={analyticsCombo} onClose={() => setAnalyticsCombo(null)} />
      )}
    </div>
  );
};
