import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Package, ShoppingCart, CreditCard, Home, LogOut, Store } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';
import { Price } from '@/components/ui';

const navItems = [
  { to: '/retailer', label: 'Overview', icon: Home, end: true },
  { to: '/retailer/catalog', label: 'Catalog', icon: Package },
  { to: '/retailer/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/retailer/credit', label: 'Credit', icon: CreditCard },
];

export const RetailerLayout = () => {
  const { user, logout } = useAuthStore();
  const { totalItems, subtotal } = useCartStore();
  const navigate = useNavigate();

  const creditPct = user ? Math.round(((user.creditUsed || 0) / (user.creditLimit || 1)) * 100) : 0;

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      <aside className="w-52 flex-shrink-0 bg-surface border-r border-white/[0.06] flex flex-col">
        <div className="flex items-center gap-2.5 p-4 border-b border-white/[0.06]">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold to-orange-600 flex items-center justify-center">
            <Store size={15} className="text-bg" />
          </div>
          <div>
            <div className="font-display font-bold text-sm">KSN Store</div>
            <div className="text-[9px] text-white/30 uppercase tracking-widest">Retailer</div>
          </div>
        </div>

        {/* Credit widget */}
        <div className="mx-3 mt-3 p-3 rounded-xl bg-gold/10 border border-gold/20">
          <div className="text-[9px] text-white/40 uppercase tracking-widest mb-1">Credit Available</div>
          <Price amount={(user?.creditLimit || 0) - (user?.creditUsed || 0)} className="text-gold text-lg" />
          <div className="mt-2 h-1 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-gold rounded-full transition-all"
              style={{ width: `${creditPct}%` }} />
          </div>
          <div className="text-[10px] text-white/30 mt-1">{creditPct}% used of <Price amount={user?.creditLimit || 0} className="text-[10px] text-white/30 font-normal" /></div>
        </div>

        <nav className="flex-1 p-2 mt-2 flex flex-col gap-0.5">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `nav-item ${isActive ? 'bg-gold/10 text-gold' : ''}`}>
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Cart summary */}
        {totalItems() > 0 && (
          <div className="mx-3 mb-2 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div className="text-[10px] text-white/40 mb-1">Cart</div>
            <div className="flex justify-between items-center">
              <span className="text-sm">{totalItems()} items</span>
              <Price amount={subtotal()} className="text-sm text-gold" />
            </div>
            <button onClick={() => navigate('/retailer/checkout')} className="btn-primary w-full mt-2 py-1.5 text-xs">
              Checkout
            </button>
          </div>
        )}

        <div className="p-2 border-t border-white/[0.06]">
          <button onClick={() => { logout(); navigate('/login'); }} className="nav-item text-coral hover:text-coral hover:bg-coral/10 w-full">
            <LogOut size={16} /> <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 bg-surface border-b border-white/[0.06] flex items-center justify-between px-6 flex-shrink-0">
          <div className="text-sm text-white/30">
            Welcome, <span className="text-white">{user?.retailerDetails?.businessName || user?.name}</span>
          </div>
          <div className="text-[10px] text-white/20 uppercase tracking-widest">
            {user?.isApproved ? '✓ Approved' : '⏳ Pending Approval'}
          </div>
        </header>
        <main className="flex-1 overflow-auto px-6 pb-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
