import React, { useState } from 'react';
import { Search, CheckCircle, XCircle } from 'lucide-react';
import { useRetailers, useApproveRetailer } from '@/hooks/useQueries';
import { PageLoader, StatusBadge, Price, ProgressBar, EmptyState } from '@/components/ui';
import type { User } from '@/types';

export const AdminRetailers = () => {
  const [search, setSearch] = useState('');
  const [approvedFilter, setApprovedFilter] = useState<string>('');
  const { data, isLoading } = useRetailers({ search: search || undefined, approved: approvedFilter || undefined });
  const approveMutation = useApproveRetailer();

  const handleApprove = async (id: string) => {
    const creditLimit = prompt('Set credit limit (₹):', '50000');
    if (!creditLimit) return;
    await approveMutation.mutateAsync({ id, creditLimit: Number(creditLimit) });
  };

  return (
    <div className="flex flex-col gap-5 animate-fade-up">
      <div>
        <h1 className="section-title text-xl">Retailers</h1>
        <p className="text-white/30 text-sm mt-0.5">Manage retailer accounts & credit</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Retailers', value: data?.pagination?.total || 0, color: 'text-emerald' },
          { label: 'Approved', value: '—', color: 'text-accent' },
          { label: 'Pending Approval', value: '—', color: 'text-gold' },
        ].map(s => (
          <div key={s.label} className="glass p-4">
            <div className="label">{s.label}</div>
            <div className={`stat-value ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input className="input pl-9" placeholder="Search retailers..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-40" value={approvedFilter} onChange={e => setApprovedFilter(e.target.value)}>
          <option value="">All</option>
          <option value="true">Approved</option>
          <option value="false">Pending</option>
        </select>
      </div>

      {isLoading ? <PageLoader /> : (
        <div className="glass overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/[0.06]">
                {['Business', 'Contact', 'City', 'Credit Limit', 'Credit Used', 'Status', 'Actions'].map(h => (
                  <th key={h} className="table-header text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!data?.data?.length && (
                <tr><td colSpan={7}><EmptyState icon="🏪" title="No retailers found" /></td></tr>
              )}
              {data?.data?.map((retailer: User) => {
                const pct = retailer.creditLimit ? Math.round((retailer.creditUsed || 0) / retailer.creditLimit * 100) : 0;
                return (
                  <tr key={retailer.id} className="table-row">
                    <td className="table-cell">
                      <div className="font-semibold text-sm">{retailer.retailerDetails?.businessName || retailer.name}</div>
                      <div className="text-xs text-white/30">{retailer.email}</div>
                    </td>
                    <td className="table-cell text-sm text-white/50">{retailer.phone || '—'}</td>
                    <td className="table-cell text-sm text-white/50">{retailer.retailerDetails?.city || '—'}</td>
                    <td className="table-cell"><Price amount={retailer.creditLimit || 0} className="text-sm" /></td>
                    <td className="table-cell min-w-[140px]">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={pct} max={100} color={pct > 80 ? 'bg-coral' : 'bg-accent'} />
                        <span className={`text-xs font-mono flex-shrink-0 ${pct > 80 ? 'text-coral' : 'text-white/40'}`}>{pct}%</span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <StatusBadge status={retailer.isApproved ? 'approved' : 'pending'} />
                    </td>
                    <td className="table-cell">
                      <div className="flex gap-1">
                        {!retailer.isApproved && (
                          <button onClick={() => handleApprove(retailer.id)}
                            className="p-2 rounded-lg hover:bg-emerald/10 text-white/40 hover:text-emerald transition-colors"
                            title="Approve">
                            <CheckCircle size={14} />
                          </button>
                        )}
                        <button className="p-2 rounded-lg hover:bg-coral/10 text-white/40 hover:text-coral transition-colors" title="Block">
                          <XCircle size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
