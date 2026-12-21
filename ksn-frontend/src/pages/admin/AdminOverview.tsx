import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Package, Users, FileText, TrendingUp, AlertTriangle } from 'lucide-react';
import { useDashboardStats } from '@/hooks/useQueries';
import { StatCard, PageLoader, StatusBadge, Price } from '@/components/ui';

const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const COLORS = ['#00d4ff', '#f5c518', '#00e5a0', '#b388ff'];

export const AdminOverview = () => {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) return <PageLoader />;
  if (!stats) return null;

  const chartData = stats.monthlySales.map(s => ({
    name: MONTH_LABELS[(s._id.month - 1)],
    revenue: Math.round(s.revenue / 1000),
    orders: s.orders,
  }));

  return (
    <div className="flex flex-col gap-6 animate-fade-up">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          label="Total Revenue"
          value={`₹${(stats.revenue.total / 100000).toFixed(1)}L`}
          icon={<TrendingUp size={18} />}
          trend={stats.revenue.growth}
          sub="vs last month"
          color="text-accent"
        />
        <StatCard
          label="Active Orders"
          value={stats.orders.thisMonth}
          icon={<FileText size={18} />}
          sub="this month"
          color="text-gold"
        />
        <StatCard
          label="Products"
          value={stats.products.active}
          icon={<Package size={18} />}
          sub={`${stats.products.lowStock} low stock`}
          color="text-emerald"
        />
        <StatCard
          label="Retailers"
          value={stats.retailers.total}
          icon={<Users size={18} />}
          sub={`${stats.retailers.pending} pending`}
          color="text-purple"
        />
      </div>

      {/* Low stock alert */}
      {stats.products.lowStock > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-gold/10 border border-gold/20">
          <AlertTriangle size={16} className="text-gold flex-shrink-0" />
          <span className="text-sm text-gold">
            {stats.products.lowStock} product(s) are running low on stock. Review inventory.
          </span>
          <a href="/admin/inventory?filter=low-stock" className="ml-auto text-xs underline text-gold/70">View →</a>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-3 gap-4">
        {/* Revenue bar chart */}
        <div className="glass col-span-2 p-5">
          <div className="flex justify-between items-center mb-5">
            <div>
              <h3 className="section-title">Monthly Revenue</h3>
              <p className="text-white/30 text-xs mt-1">₹ (thousands) — {new Date().getFullYear()}</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barSize={20}>
              <XAxis dataKey="name" tick={{ fill: '#6b7fa3', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7fa3', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#0d1421', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, fontSize: 12 }}
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                formatter={(v: number) => [`₹${v}K`, 'Revenue']}
              />
              <Bar dataKey="revenue" fill="#00d4ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="glass p-5">
          <h3 className="section-title mb-1">By Category</h3>
          <p className="text-white/30 text-xs mb-4">Revenue split</p>
          <div className="flex justify-center">
            <PieChart width={140} height={140}>
              <Pie data={[
                { name: 'Cookware', value: 42 },
                { name: 'Dinnerware', value: 28 },
                { name: 'Storage', value: 18 },
                { name: 'Appliances', value: 12 },
              ]} cx={65} cy={65} innerRadius={40} outerRadius={65} dataKey="value">
                {COLORS.map((color, i) => <Cell key={i} fill={color} />)}
              </Pie>
            </PieChart>
          </div>
          <div className="flex flex-col gap-1.5 mt-2">
            {['Cookware', 'Dinnerware', 'Storage', 'Appliances'].map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i] }} />
                <span className="text-xs text-white/40 flex-1">{label}</span>
                <span className="text-xs font-mono">{[42, 28, 18, 12][i]}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="glass p-5">
        <div className="flex justify-between items-center mb-4">
          <h3 className="section-title">Recent Orders</h3>
          <a href="/admin/orders" className="text-accent text-xs hover:underline">View all →</a>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.04]">
              {['Order #', 'Customer', 'Total', 'Status', 'Date'].map(h => (
                <th key={h} className="table-header text-left font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.recentOrders.map(order => (
              <tr key={order._id} className="table-row">
                <td className="table-cell font-mono text-accent text-xs">{order.orderNumber}</td>
                <td className="table-cell">{(order.customer as any)?.name || '—'}</td>
                <td className="table-cell"><Price amount={order.pricing.total} /></td>
                <td className="table-cell"><StatusBadge status={order.status} /></td>
                <td className="table-cell text-white/30 text-xs">{new Date(order.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
