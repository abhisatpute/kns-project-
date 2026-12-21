import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';

// Layouts
import { AdminLayout } from '@/components/layout/AdminLayout';
import { RetailerLayout } from '@/components/layout/RetailerLayout';
import { CustomerLayout } from '@/components/layout/CustomerLayout';

// Pages
import { LoginPage } from '@/pages/LoginPage';
import { AdminOverview } from '@/pages/admin/AdminOverview';
import { AdminInventory } from '@/pages/admin/AdminInventory';
import { AdminOrders } from '@/pages/admin/AdminOrders';
import { AdminRetailers } from '@/pages/admin/AdminRetailers';
import { AdminCombos } from '@/pages/admin/AdminCombos';
import { AdminReports } from '@/pages/admin/AdminReports';
import { AdminSettings } from '@/pages/admin/AdminSettings';
import { RetailerCatalog } from '@/pages/retailer/RetailerCatalog';
import { ShopHome } from '@/pages/customer/pages/ShopHome';
import { ShopCombos } from '@/pages/customer/pages/ShopCombos';
import { ComboDetail } from '@/pages/customer/pages/ComboDetail';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

// ─── Route Guard ──────────────────────────────────────────────────────────────
const PrivateRoute = ({ children, roles }: { children: React.ReactNode; roles: string[] }) => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

// ─── Placeholder page ─────────────────────────────────────────────────────────
const ComingSoon = ({ title }: { title: string }) => (
  <div className="flex flex-col items-center justify-center h-64 gap-4 animate-fade-up">
    <div className="text-5xl animate-float">🚧</div>
    <h2 className="font-display font-bold text-xl">{title}</h2>
    <p className="text-white/30 text-sm">This page is under construction</p>
  </div>
);

// ─── App ──────────────────────────────────────────────────────────────────────
export const App = () => {
  const { user } = useAuthStore();

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<LoginPage />} />

          {/* Admin */}
          <Route path="/admin" element={<PrivateRoute roles={['admin']}><AdminLayout /></PrivateRoute>}>
            <Route index element={<AdminOverview />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="combos" element={<AdminCombos />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="retailers" element={<AdminRetailers />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Retailer */}
          <Route path="/retailer" element={<PrivateRoute roles={['retailer']}><RetailerLayout /></PrivateRoute>}>
            <Route index element={<ComingSoon title="Retailer Overview" />} />
            <Route path="catalog" element={<RetailerCatalog />} />
            <Route path="orders" element={<ComingSoon title="My Orders" />} />
            <Route path="credit" element={<ComingSoon title="Credit Account" />} />
            <Route path="checkout" element={<ComingSoon title="Checkout" />} />
          </Route>

          {/* Customer */}
          <Route path="/shop" element={<PrivateRoute roles={['customer']}><CustomerLayout /></PrivateRoute>}>
            <Route index element={<ShopHome />} />
            <Route path="products" element={<ComingSoon title="All Products" />} />
            <Route path="combos" element={<ShopCombos />} />
            <Route path="combos/:id" element={<ComingSoon title="Bundle Detail" />} />
            <Route path="orders" element={<ComingSoon title="My Orders" />} />
            <Route path="cart" element={<ComingSoon title="Cart & Checkout" />} />
            <Route path="profile" element={<ComingSoon title="My Profile" />} />
          </Route>

          {/* Default redirect */}
          <Route path="/" element={
            user ? (
              user.role === 'admin' ? <Navigate to="/admin" replace /> :
              user.role === 'retailer' ? <Navigate to="/retailer" replace /> :
              <Navigate to="/shop" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          } />

          {/* 404 */}
          <Route path="*" element={
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <div className="text-7xl mb-4">404</div>
                <p className="text-white/30">Page not found</p>
              </div>
            </div>
          } />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};
