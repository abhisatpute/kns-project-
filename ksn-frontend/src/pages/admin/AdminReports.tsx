import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { Download, TrendingUp, TrendingDown, Calendar, RefreshCw } from 'lucide-react';
import { useDashboardStats } from '@/hooks/useQueries';
import { PageLoader, Price } from '@/components/ui';

// ─── Mock data generators ─────────────────────────────────────────────────────
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const revenueData = MONTHS.map((m, i) => ({
  month: m,
  retail: Math.floor(Math.random() * 80000 + 40000),
  wholesale: Math.floor(Math.random() * 120000 + 60000),
  combos: Math.floor(Math.random() * 30000 + 15000),
}));

const categoryData = [
  { name: 'Cookware', value: 42, revenue: 312000, units: 1842 },
  { name: 'Dinnerware', value: 28, revenue: 208000, units: 962 },
  { name: 'Storage', value: 18, revenue: 134000, units: 1231 },
  { name: 'Appliances', value: 12, revenue: 89000, units: 287 },
];

const topProducts = [
  { name: 'SS Pressure Cooker 5L', sold: 412, revenue: 370800, growth: 18 },
  { name: 'Non-stick Kadai Set', sold: 298, revenue: 447002, growth: 12 },
  { name: 'Steel Dinner Set 27pc', sold: 231, revenue: 808269, growth: -4 },
  { name: 'Induction Tawa 30cm', sold: 189, revenue: 132111, growth: 31 },
  { name: 'Thermos Flask 1L', sold: 178, revenue: 97622, growth: 8 },
];

const retailerPerf = [
  { name: 'Sunita Enterprises', orders: 142, revenue: 284000, city: 'Pune' },
  { name: 'Krishna Traders', orders: 98, revenue: 196000, city: 'Mumbai' },
  { name: 'Kaveri Distributors', orders: 87, revenue: 174000, city: 'Aurangabad' },
  { name: 'Meera Steel House', orders: 74, revenue: 148000, city: 'Nashik' },
  { name: 'Raj Kitchenware', orders: 61, revenue: 122000, city: 'Pune' },
];

const dailyOrders = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  orders: Math.floor(Math.random() * 25 + 5),
  cancelled: Math.floor(Math.random() * 4),
}));

const COLORS = ['#00d4ff', '#f5c518', '#00e5a0', '#b388ff', '#ff6b6b'];

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface border border-white/[0.08] rounded-xl p-3 text-xs shadow-xl">
      <div className="text-white/40 mb-2 font-semibold">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-white/60">{p.name}:</span>
          <span className="font-mono font-semibold">{typeof p.value === 'number' && p.value > 1000 ? `₹${p.value.toLocaleString()}` : p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Period Selector ──────────────────────────────────────────────────────────
const PeriodSelector = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
  <div className="flex gap-1 bg-white/[0.04] p-1 rounded-xl">
    {['7D', '30D', '3M', '6M', '1Y'].map(p => (
      <button key={p} onClick={() => onChange(p)}
        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${value === p ? 'bg-accent text-bg' : 'text-white/40 hover:text-white'}`}>
        {p}
      </button>
    ))}
  </div>
);

// ─── Section card wrapper ─────────────────────────────────────────────────────
const ChartCard = ({ title, subtitle, action, children }: {
  title: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode;
}) => (
  <div className="glass p-5">
    <div className="flex justify-between items-start mb-5">
      <div>
        <div className="font-display font-bold text-sm">{title}</div>
        {subtitle && <div className="text-xs text-white/30 mt-0.5">{subtitle}</div>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

// ─── Main Reports Page ────────────────────────────────────────────────────────
export const AdminReports = () => {
  const [period, setPeriod] = useState('30D');
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'retailers' | 'orders'>('overview');
  const { data: stats, isLoading, refetch } = useDashboardStats();

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'products', label: 'Products' },
    { id: 'retailers', label: 'Retailers' },
    { id: 'orders', label: 'Orders' },
  ] as const;

  return (
    <div className="flex flex-col gap-6 animate-fade-up">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-display font-bold text-xl">Reports & Analytics</h1>
          <p className="text-white/30 text-sm mt-0.5">Business insights & performance metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <PeriodSelector value={period} onChange={setPeriod} />
          <button onClick={() => refetch()} className="btn-ghost py-2 px-3 flex items-center gap-1.5 text-xs">
            <RefreshCw size={13} /> Refresh
          </button>
          <button className="btn-ghost py-2 px-3 flex items-center gap-1.5 text-xs">
            <Download size={13} /> Export CSV
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/[0.06]">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-semibold transition-all border-b-2 -mb-px ${
              activeTab === tab.id
                ? 'border-accent text-accent'
                : 'border-transparent text-white/40 hover:text-white'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Overview Tab ── */}
      {activeTab === 'overview' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-5">
          {/* KPI row */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Total Revenue', value: '₹7.43L', change: 18.4, color: 'text-accent', icon: '💰' },
              { label: 'Total Orders', value: '2,847', change: 7.2, color: 'text-gold', icon: '📦' },
              { label: 'Avg Order Value', value: '₹2,610', change: -3.1, color: 'text-emerald', icon: '🧮' },
              { label: 'New Customers', value: '143', change: 22.8, color: 'text-purple', icon: '👥' },
            ].map((k, i) => (
              <motion.div key={k.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }} className="glass p-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-lg">{k.icon}</span>
                  <span className={`flex items-center gap-1 text-xs font-semibold ${k.change >= 0 ? 'text-emerald' : 'text-coral'}`}>
                    {k.change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {Math.abs(k.change)}%
                  </span>
                </div>
                <div className={`font-display font-extrabold text-2xl ${k.color}`}>{k.value}</div>
                <div className="text-[10px] text-white/30 uppercase tracking-widest mt-1">{k.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Revenue stacked area */}
          <ChartCard title="Revenue Breakdown" subtitle="Retail vs Wholesale vs Combos (₹)"
            action={<PeriodSelector value={period} onChange={setPeriod} />}>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueData}>
                <defs>
                  {[['retail', '#00d4ff'], ['wholesale', '#f5c518'], ['combos', '#00e5a0']].map(([key, color]) => (
                    <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={color as string} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={color as string} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <XAxis dataKey="month" tick={{ fill: '#6b7fa3', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7fa3', fontSize: 10 }} axisLine={false} tickLine={false}
                  tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#6b7fa3' }} />
                <Area type="monotone" dataKey="retail" name="Retail" stroke="#00d4ff" fill="url(#grad-retail)" strokeWidth={2} />
                <Area type="monotone" dataKey="wholesale" name="Wholesale" stroke="#f5c518" fill="url(#grad-wholesale)" strokeWidth={2} />
                <Area type="monotone" dataKey="combos" name="Combos" stroke="#00e5a0" fill="url(#grad-combos)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 2-col row */}
          <div className="grid grid-cols-2 gap-5">
            {/* Category donut + table */}
            <ChartCard title="Revenue by Category" subtitle="Distribution across product lines">
              <div className="flex items-center gap-4">
                <PieChart width={130} height={130}>
                  <Pie data={categoryData} cx={60} cy={60} innerRadius={38} outerRadius={60}
                    dataKey="value" paddingAngle={3}>
                    {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                </PieChart>
                <div className="flex-1 flex flex-col gap-2">
                  {categoryData.map((c, i) => (
                    <div key={c.name} className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i] }} />
                      <span className="text-xs text-white/50 flex-1">{c.name}</span>
                      <span className="text-xs font-mono font-semibold">{c.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-1">
                {categoryData.map((c, i) => (
                  <div key={c.name} className="flex justify-between py-1.5 border-b border-white/[0.03] last:border-0">
                    <span className="text-xs text-white/50">{c.name}</span>
                    <div className="flex gap-4">
                      <span className="text-xs font-mono text-white/30">{c.units} units</span>
                      <span className="text-xs font-mono" style={{ color: COLORS[i] }}>₹{(c.revenue / 1000).toFixed(0)}K</span>
                    </div>
                  </div>
                ))}
              </div>
            </ChartCard>

            {/* Order status donut */}
            <ChartCard title="Order Status" subtitle="Current pipeline breakdown">
              <div className="flex justify-center mb-4">
                <PieChart width={160} height={160}>
                  <Pie
                    data={[
                      { name: 'Delivered', value: 68 },
                      { name: 'Processing', value: 14 },
                      { name: 'Shipped', value: 10 },
                      { name: 'Pending', value: 6 },
                      { name: 'Cancelled', value: 2 },
                    ]}
                    cx={75} cy={75} innerRadius={48} outerRadius={72} dataKey="value" paddingAngle={2}
                  >
                    {['#00e5a0', '#f5c518', '#00d4ff', '#b388ff', '#ff6b6b'].map((c, i) => <Cell key={i} fill={c} />)}
                  </Pie>
                  <text x={75} y={70} textAnchor="middle" fill="#e8f0fe" fontSize={18} fontWeight={700} fontFamily="Syne">2,847</text>
                  <text x={75} y={87} textAnchor="middle" fill="#6b7fa3" fontSize={9} fontFamily="DM Sans">TOTAL</text>
                </PieChart>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  { label: 'Delivered', pct: 68, color: '#00e5a0' },
                  { label: 'Processing', pct: 14, color: '#f5c518' },
                  { label: 'Shipped', pct: 10, color: '#00d4ff' },
                  { label: 'Pending', pct: 6, color: '#b388ff' },
                  { label: 'Cancelled', pct: 2, color: '#ff6b6b' },
                ].map(s => (
                  <div key={s.label} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.color }} />
                    <span className="text-xs text-white/40 flex-1">{s.label}</span>
                    <div className="w-24 h-1 bg-white/[0.05] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${s.pct}%`, background: s.color }} />
                    </div>
                    <span className="text-xs font-mono w-8 text-right" style={{ color: s.color }}>{s.pct}%</span>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>
        </motion.div>
      )}

      {/* ── Products Tab ── */}
      {activeTab === 'products' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-5">
          <ChartCard title="Monthly Units Sold by Category"
            subtitle="Stacked comparison across product lines">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={revenueData.slice(0, 8)} barSize={16}>
                <XAxis dataKey="month" tick={{ fill: '#6b7fa3', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7fa3', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#6b7fa3' }} />
                <Bar dataKey="retail" name="Retail" fill="#00d4ff" radius={[3, 3, 0, 0]} stackId="a" />
                <Bar dataKey="wholesale" name="Wholesale" fill="#f5c518" radius={[3, 3, 0, 0]} stackId="a" />
                <Bar dataKey="combos" name="Combos" fill="#00e5a0" radius={[3, 3, 0, 0]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Top Performing Products" subtitle="Ranked by units sold">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.04]">
                  {['#', 'Product', 'Units Sold', 'Revenue', 'Growth'].map(h => (
                    <th key={h} className="text-left py-2 px-3 text-[10px] text-white/30 uppercase tracking-widest font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p, i) => (
                  <tr key={p.name} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${i < 3 ? 'bg-gold/20 text-gold' : 'bg-white/[0.04] text-white/30'}`}>
                        {i + 1}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-sm font-medium">{p.name}</td>
                    <td className="py-3 px-3 font-mono text-sm">{p.sold.toLocaleString()}</td>
                    <td className="py-3 px-3"><Price amount={p.revenue} className="text-sm text-accent" /></td>
                    <td className="py-3 px-3">
                      <span className={`flex items-center gap-1 text-xs font-semibold ${p.growth >= 0 ? 'text-emerald' : 'text-coral'}`}>
                        {p.growth >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                        {Math.abs(p.growth)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ChartCard>
        </motion.div>
      )}

      {/* ── Retailers Tab ── */}
      {activeTab === 'retailers' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-5">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Active Retailers', value: 68, color: 'text-emerald' },
              { label: 'Total Credit Issued', value: '₹34L', color: 'text-gold' },
              { label: 'Credit Utilisation', value: '64%', color: 'text-coral' },
            ].map(s => (
              <div key={s.label} className="glass p-4">
                <div className="label mb-1">{s.label}</div>
                <div className={`font-display font-extrabold text-2xl ${s.color}`}>{s.value}</div>
              </div>
            ))}
          </div>

          <ChartCard title="Top Retailers by Revenue" subtitle="Wholesale order performance">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={retailerPerf} layout="vertical" barSize={14}>
                <XAxis type="number" tick={{ fill: '#6b7fa3', fontSize: 10 }} axisLine={false} tickLine={false}
                  tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#6b7fa3', fontSize: 10 }} axisLine={false} tickLine={false} width={130} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="#f5c518" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Retailer Performance Table" subtitle="Orders, revenue and activity">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.04]">
                  {['Retailer', 'City', 'Orders', 'Revenue', 'Avg Order'].map(h => (
                    <th key={h} className="text-left py-2 px-3 text-[10px] text-white/30 uppercase tracking-widest font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {retailerPerf.map((r, i) => (
                  <tr key={r.name} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-3 text-sm font-medium">{r.name}</td>
                    <td className="py-3 px-3 text-xs text-white/40">{r.city}</td>
                    <td className="py-3 px-3 font-mono text-sm">{r.orders}</td>
                    <td className="py-3 px-3"><Price amount={r.revenue} className="text-sm text-gold" /></td>
                    <td className="py-3 px-3"><Price amount={Math.round(r.revenue / r.orders)} className="text-sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ChartCard>
        </motion.div>
      )}

      {/* ── Orders Tab ── */}
      {activeTab === 'orders' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-5">
          <ChartCard title="Daily Orders — Last 30 Days"
            subtitle="Orders placed vs cancelled"
            action={
              <div className="flex items-center gap-1.5 text-xs text-white/30">
                <Calendar size={12} /> Last 30 days
              </div>
            }>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={dailyOrders}>
                <defs>
                  <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00d4ff" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#00d4ff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="canGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff6b6b" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#ff6b6b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fill: '#6b7fa3', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7fa3', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#6b7fa3' }} />
                <Area type="monotone" dataKey="orders" name="Orders" stroke="#00d4ff" fill="url(#ordGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="cancelled" name="Cancelled" stroke="#ff6b6b" fill="url(#canGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <div className="grid grid-cols-2 gap-5">
            <ChartCard title="Orders by Payment Method" subtitle="COD vs Online vs Credit">
              <div className="flex flex-col gap-3 mt-2">
                {[
                  { method: 'Cash on Delivery', pct: 48, count: 1367, color: '#f5c518' },
                  { method: 'Online (UPI/Card)', pct: 31, count: 882, color: '#00d4ff' },
                  { method: 'Retailer Credit', pct: 21, count: 598, color: '#b388ff' },
                ].map(m => (
                  <div key={m.method}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-white/50">{m.method}</span>
                      <span className="font-mono text-white/30">{m.count} · {m.pct}%</span>
                    </div>
                    <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${m.pct}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className="h-full rounded-full" style={{ background: m.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </ChartCard>

            <ChartCard title="Hourly Order Pattern" subtitle="Peak order times">
              <ResponsiveContainer width="100%" height={140}>
                <BarChart
                  data={[9,11,14,18,7,4,6,12,16,20,17,8].map((v, i) => ({ hour: `${i + 8}h`, orders: v }))}
                  barSize={12}>
                  <XAxis dataKey="hour" tick={{ fill: '#6b7fa3', fontSize: 9 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="orders" name="Orders"
                    radius={[3, 3, 0, 0]}
                    fill="#00d4ff"
                    label={false}
                  >
                    {[9,11,14,18,7,4,6,12,16,20,17,8].map((v, i) => (
                      <Cell key={i} fill={v >= 16 ? '#00d4ff' : '#00d4ff44'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="text-[10px] text-white/20 text-center mt-1">Peak: 5 PM – 9 PM</div>
            </ChartCard>
          </div>
        </motion.div>
      )}
    </div>
  );
};
