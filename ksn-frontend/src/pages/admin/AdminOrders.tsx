import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { useOrders, useUpdateOrderStatus } from '@/hooks/useQueries';
import { PageLoader, StatusBadge, Price, Pagination, EmptyState } from '@/components/ui';
import type { Order, OrderStatus } from '@/types';

const STATUS_PIPELINE: OrderStatus[] = [
  'pending', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered',
];

export const AdminOrders = () => {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const { data, isLoading } = useOrders({ page, status: statusFilter || undefined, search: search || undefined });
  const updateStatus = useUpdateOrderStatus();

  const handleStatusChange = async (orderId: string, status: string) => {
    await updateStatus.mutateAsync({ id: orderId, status });
  };

  return (
    <div className="flex flex-col gap-5 animate-fade-up">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="section-title text-xl">Orders</h1>
          <p className="text-white/30 text-sm mt-0.5">Manage & track all orders</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input className="input pl-9" placeholder="Search order number..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-44" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUS_PIPELINE.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Status pipeline summary */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_PIPELINE.map(status => (
          <button key={status} onClick={() => setStatusFilter(statusFilter === status ? '' : status)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${statusFilter === status ? 'bg-accent text-bg' : 'bg-white/[0.04] text-white/40 hover:bg-white/[0.07]'}`}>
            {status.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {isLoading ? <PageLoader /> : (
        <div className="glass overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/[0.06]">
                {['Order', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date', 'Actions'].map(h => (
                  <th key={h} className="table-header text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!data?.data?.length && (
                <tr><td colSpan={8}><EmptyState icon="📋" title="No orders found" /></td></tr>
              )}
              {data?.data?.map((order: Order) => (
                <React.Fragment key={order._id}>
                  <tr className={`table-row cursor-pointer ${expandedOrder === order._id ? 'bg-white/[0.03]' : ''}`}
                    onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}>
                    <td className="table-cell font-mono text-accent text-xs">{order.orderNumber}</td>
                    <td className="table-cell text-sm">{(order.customer as any)?.name}</td>
                    <td className="table-cell text-white/50">{order.items.length} items</td>
                    <td className="table-cell"><Price amount={order.pricing.total} className="text-sm" /></td>
                    <td className="table-cell"><StatusBadge status={order.paymentStatus} /></td>
                    <td className="table-cell"><StatusBadge status={order.status} /></td>
                    <td className="table-cell text-white/30 text-xs">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="table-cell">
                      <select className="input py-1 text-xs w-36"
                        value={order.status}
                        onChange={e => handleStatusChange(order._id, e.target.value)}
                        onClick={e => e.stopPropagation()}>
                        {[...STATUS_PIPELINE, 'cancelled'].map(s => (
                          <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                  {expandedOrder === order._id && (
                    <tr className="bg-white/[0.01]">
                      <td colSpan={8} className="px-6 py-4">
                        <div className="grid grid-cols-2 gap-6">
                          <div>
                            <div className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Order Items</div>
                            {order.items.map((item, i) => (
                              <div key={i} className="flex justify-between items-center py-1.5 border-b border-white/[0.04] last:border-0">
                                <span className="text-sm">{item.name} × {item.quantity}</span>
                                <Price amount={item.totalPrice} className="text-sm" />
                              </div>
                            ))}
                          </div>
                          <div>
                            <div className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Shipping Address</div>
                            <div className="text-sm text-white/50 leading-relaxed">
                              {order.shippingAddress.name}<br />
                              {order.shippingAddress.line1}<br />
                              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
          {data?.pagination && (
            <div className="p-4 border-t border-white/[0.04]">
              <Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={setPage} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
