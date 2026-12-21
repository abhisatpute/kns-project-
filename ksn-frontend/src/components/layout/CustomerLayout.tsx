import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut, Zap, Phone, Mail, MapPin, ChefHat } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';

export const CustomerLayout = () => {
  const { user, logout } = useAuthStore();
  const { totalItems } = useCartStore();
  const navigate = useNavigate();

  const navLinks = [
    { to: '/shop', label: 'Home', end: true },
    { to: '/shop/products', label: 'Products' },
    { to: '/shop/combos', label: 'Bundles' },
    { to: '/shop/orders', label: 'My Orders' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">

      {/* Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
        <div className="w-full px-6 h-14 flex items-center justify-between">

          {/* LEFT - Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/shop')}>
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-orange-600 to-orange-800 flex items-center justify-center">
              <Zap size={13} className="text-white" />
            </div>
            <span className="font-display font-bold text-gray-800">KSN Shop</span>
          </div>

          {/* CENTER - Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            {navLinks.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-sm transition-all ${
                    isActive
                      ? 'bg-red-50 text-red-600 font-semibold'
                      : 'text-gray-600 hover:text-red-600 hover:bg-red-50'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* RIGHT - Cart + Logout */}
          <div className="flex items-center gap-3">

            {/* Cart */}
            <button
              onClick={() => navigate('/shop/cart')}
              className="relative flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg border border-gray-200 hover:border-red-300 hover:text-red-600 transition"
            >
              <ShoppingCart size={16} />

              {totalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {totalItems()}
                </span>
              )}
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg border border-gray-200 hover:border-red-300 hover:text-red-600 transition"
            >
              <LogOut size={16} />
            </button>

          </div>
        </div>
      </header>

      {/* Main Content FULL WIDTH */}
      <main className="flex-1 w-full px-6 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="mt-16 relative">
      <div className="semicircle-footer bg-primary text-primary-foreground pt-16 pb-8 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div className="text-center md:text-left">
              <div className="flex items-center gap-2 justify-center md:justify-start mb-4">
                <ChefHat className="w-6 h-6" />
                <span className="font-display text-2xl font-bold">
                  Rasoi<span className="text-accent">Kart</span>
                </span>
              </div>
              <p className="text-sm opacity-80 max-w-xs mx-auto md:mx-0">
                Premium Indian cooking utensils crafted with tradition. From copper kadhais to brass masala dabbas — we bring the soul of Indian kitchens to your home.
              </p>
            </div>
            <div className="text-center">
              <h4 className="font-display font-bold text-lg mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm opacity-80">
                <li className="hover:opacity-100 transition-opacity cursor-pointer">About Us</li>
                <li className="hover:opacity-100 transition-opacity cursor-pointer">Wedding Combos</li>
                <li className="hover:opacity-100 transition-opacity cursor-pointer">Delivery Info</li>
                <li className="hover:opacity-100 transition-opacity cursor-pointer">Return Policy</li>
              </ul>
            </div>
            <div className="text-center md:text-right">
              <h4 className="font-display font-bold text-lg mb-4">Contact Us</h4>
              <ul className="space-y-3 text-sm opacity-80">
                <li className="flex items-center gap-2 justify-center md:justify-end">
                  <Phone className="w-4 h-4" /> +91 98765 43210
                </li>
                <li className="flex items-center gap-2 justify-center md:justify-end">
                  <Mail className="w-4 h-4" /> hello@rasoikart.in
                </li>
                <li className="flex items-center gap-2 justify-center md:justify-end">
                  <MapPin className="w-4 h-4" /> Jaipur, Rajasthan
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-primary-foreground/20 pt-6 text-center text-sm opacity-60">
            © 2026 RasoiKart. All rights reserved. Made with 🧡
          </div>
        </div>
      </div>
    </footer>

    </div>
  );
};

// import React from 'react';
// import { NavLink, Outlet, useNavigate } from 'react-router-dom';
// import { ShoppingCart, LogOut, Zap, User } from 'lucide-react';
// import { useAuthStore } from '@/store/auth.store';
// import { useCartStore } from '@/store/cart.store';

// export const CustomerLayout = () => {
//   const { user, logout } = useAuthStore();
//   const { totalItems } = useCartStore();
//   const navigate = useNavigate();

//   const navLinks = [
//     { to: '/shop', label: 'Home', end: true },
//     { to: '/shop/products', label: 'Products' },
//     { to: '/shop/combos', label: 'Bundles' },
//     { to: '/shop/orders', label: 'My Orders' },
//   ];

//   return (
//     <div className="min-h-screen flex flex-col">
//       <header className="sticky top-0 z-20 bg-surface/80 backdrop-blur-glass border-b border-white/[0.06]">
//         <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
//           <div className="flex items-center gap-2">
//             <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-coral to-red-700 flex items-center justify-center">
//               <Zap size={13} className="text-white" />
//             </div>
//             <span className="font-display font-bold">KSN Shop</span>
//           </div>

//           <nav className="hidden md:flex items-center gap-1">
//             {navLinks.map(({ to, label, end }) => (
//               <NavLink key={to} to={to} end={end}
//                 className={({ isActive }) =>
//                   `px-3 py-1.5 rounded-lg text-sm transition-all ${isActive ? 'bg-coral/10 text-coral' : 'text-white/50 hover:text-white'}`
//                 }>
//                 {label}
//               </NavLink>
//             ))}
//           </nav>

//           <div className="flex items-center gap-2">
//             <button onClick={() => navigate('/shop/cart')}
//               className="btn-ghost py-1.5 px-3 flex items-center gap-2 text-sm">
//               <ShoppingCart size={15} />
//               {totalItems() > 0 && (
//                 <span className="bg-coral text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{totalItems()}</span>
//               )}
//             </button>
//             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-coral/50 to-purple/50 flex items-center justify-center text-xs font-bold cursor-pointer"
//               onClick={() => navigate('/shop/profile')}>
//               {user?.name?.[0]?.toUpperCase()}
//             </div>
//           </div>
//         </div>
//       </header>

//       <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">
//         <Outlet />
//       </main>

//       <footer className="border-t border-white/[0.06] py-6 text-center text-white/20 text-xs">
//         © 2024 KSN Platform · Kitchen & Steel Network
//       </footer>
//     </div>
//   );
// };
