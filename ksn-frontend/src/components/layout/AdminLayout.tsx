import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Gift, FileText, Users, BarChart3,
  Settings, Bell, LogOut, ChevronLeft, ChevronRight, Zap,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/inventory', label: 'Inventory', icon: Package },
  { to: '/admin/combos', label: 'Combos', icon: Gift },
  { to: '/admin/orders', label: 'Orders', icon: FileText },
  { to: '/admin/retailers', label: 'Retailers', icon: Users },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">

      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-16' : 'w-56'} flex-shrink-0 bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out`}>

        {/* Logo */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-200">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-600 to-orange-700 flex items-center justify-center flex-shrink-0">
            <Zap size={16} className="text-white" />
          </div>

          {!collapsed && (
            <div>
              <div className="font-display font-bold text-sm tracking-tight text-gray-800">KSN</div>
              <div className="text-[9px] text-gray-400 uppercase tracking-widest">Platform</div>
            </div>
          )}
        </div>

        {/* Role badge */}
        {!collapsed && (
          <div className="mx-3 mt-3 p-2.5 rounded-xl bg-orange-50 border border-orange-200">
            <div className="text-[9px] text-orange-600 uppercase tracking-widest">Logged in as</div>
            <div className="text-sm font-semibold mt-0.5 text-gray-700">{user?.name}</div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 p-2 flex flex-col gap-0.5 mt-2">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                  isActive
                    ? 'bg-orange-50 text-orange-600 font-semibold'
                    : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
                } ${collapsed ? 'justify-center px-0' : ''}`
              }
            >
              <Icon size={17} className="flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-2 border-t border-gray-200 flex flex-col gap-1">

          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-orange-50 hover:text-orange-600 ${collapsed ? 'justify-center px-0' : ''}`}
          >
            {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /><span>Collapse</span></>}
          </button>

          <button
            onClick={handleLogout}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-orange-600 hover:bg-orange-50 ${collapsed ? 'justify-center px-0' : ''}`}
          >
            <LogOut size={16} className="flex-shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>

        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Topbar */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">

          <div className="text-gray-500 text-sm">Admin Dashboard</div>

          <div className="flex items-center gap-3">

            <button className="relative p-2 rounded-lg hover:bg-orange-50">
              <Bell size={16} className="text-gray-600" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-orange-600" />
            </button>

            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center text-xs font-bold text-white">
              {user?.name?.[0]?.toUpperCase()}
            </div>

          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

// import React, { useState } from 'react';
// import { NavLink, Outlet, useNavigate } from 'react-router-dom';
// import {
//   LayoutDashboard, Package, Gift, FileText, Users, BarChart3,
//   Settings, Bell, LogOut, ChevronLeft, ChevronRight, Zap,
// } from 'lucide-react';
// import { useAuthStore } from '@/store/auth.store';

// const navItems = [
//   { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
//   { to: '/admin/inventory', label: 'Inventory', icon: Package },
//   { to: '/admin/combos', label: 'Combos', icon: Gift },
//   { to: '/admin/orders', label: 'Orders', icon: FileText },
//   { to: '/admin/retailers', label: 'Retailers', icon: Users },
//   { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
//   { to: '/admin/settings', label: 'Settings', icon: Settings },
// ];

// export const AdminLayout = () => {
//   const [collapsed, setCollapsed] = useState(false);
//   const { user, logout } = useAuthStore();
//   const navigate = useNavigate();

//   const handleLogout = () => { logout(); navigate('/login'); };

//   return (
//     <div className="flex h-screen bg-bg overflow-hidden">
//       {/* Sidebar */}
//       <aside className={`${collapsed ? 'w-16' : 'w-56'} flex-shrink-0 bg-surface border-r border-white/[0.06] flex flex-col transition-all duration-300 ease-in-out`}>
//         {/* Logo */}
//         <div className="flex items-center gap-3 p-4 border-b border-white/[0.06]">
//           <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-blue-600 flex items-center justify-center flex-shrink-0 animate-glow">
//             <Zap size={16} className="text-bg" />
//           </div>
//           {!collapsed && (
//             <div>
//               <div className="font-display font-bold text-sm tracking-tight">KSN</div>
//               <div className="text-[9px] text-white/30 uppercase tracking-widest">Platform</div>
//             </div>
//           )}
//         </div>

//         {/* Role badge */}
//         {!collapsed && (
//           <div className="mx-3 mt-3 p-2.5 rounded-xl bg-accent/10 border border-accent/20">
//             <div className="text-[9px] text-accent uppercase tracking-widest">Logged in as</div>
//             <div className="text-sm font-semibold mt-0.5">{user?.name}</div>
//           </div>
//         )}

//         {/* Nav */}
//         <nav className="flex-1 p-2 flex flex-col gap-0.5 mt-2">
//           {navItems.map(({ to, label, icon: Icon, end }) => (
//             <NavLink key={to} to={to} end={end}
//               className={({ isActive }) =>
//                 `nav-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-0' : ''}`
//               }>
//               <Icon size={17} className="flex-shrink-0" />
//               {!collapsed && <span>{label}</span>}
//             </NavLink>
//           ))}
//         </nav>

//         {/* Bottom */}
//         <div className="p-2 border-t border-white/[0.06] flex flex-col gap-1">
//           <button onClick={() => setCollapsed(!collapsed)}
//             className={`nav-item ${collapsed ? 'justify-center px-0' : ''}`}>
//             {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /><span>Collapse</span></>}
//           </button>
//           <button onClick={handleLogout}
//             className={`nav-item text-coral hover:text-coral hover:bg-coral/10 ${collapsed ? 'justify-center px-0' : ''}`}>
//             <LogOut size={16} className="flex-shrink-0" />
//             {!collapsed && <span>Sign Out</span>}
//           </button>
//         </div>
//       </aside>

//       {/* Main */}
//       <div className="flex-1 flex flex-col overflow-hidden">
//         {/* Topbar */}
//         <header className="h-14 bg-surface border-b border-white/[0.06] flex items-center justify-between px-6 flex-shrink-0">
//           <div className="text-white/30 text-sm">Admin Dashboard</div>
//           <div className="flex items-center gap-3">
//             <button className="btn-ghost p-2 relative">
//               <Bell size={16} />
//               <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-coral" />
//             </button>
//             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple to-accent flex items-center justify-center text-xs font-bold">
//               {user?.name?.[0]?.toUpperCase()}
//             </div>
//           </div>
//         </header>

//         {/* Page content */}
//         <main className="flex-1 overflow-auto p-6">
//           <Outlet />
//         </main>
//       </div>
//     </div>
//   );
// };
