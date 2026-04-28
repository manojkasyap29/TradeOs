
import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';

const SidebarItem = ({ to, label, icon, active }: { to: string, label: string, icon: React.ReactNode, active: boolean }) => (
  <Link 
    to={to} 
    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active 
        ? 'bg-[#3B82F6] text-white shadow-md' 
        : 'text-blue-100 hover:bg-[#1e3a8aeb] hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </Link>
);

const Icons = {
  Dashboard: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>,
  Shipments: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>,
  Users: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
  Products: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>,
  Ports: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
  Logout: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
};

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#F9FAFB]">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-[#1E3A8A] text-white flex flex-col">
        <div className="p-6 border-b border-[#3B82F6]/30 bg-[#1E3A8A]">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-[#FAD6C9] rounded-lg">
              <svg className="w-6 h-6 text-[#1E3A8A]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 3.45L20.15 19H3.85L12 5.45zM11 16h2v2h-2v-2zm0-7h2v5h-2V9z" /></svg>
            </div>
            <span className="text-xl font-bold tracking-tight">TradeOS</span>
          </div>
        </div>
        
        <nav className="flex-grow p-4 space-y-2 overflow-y-auto custom-scrollbar">
          <SidebarItem to="/" label="Dashboard" icon={Icons.Dashboard} active={location.pathname === '/'} />
          <SidebarItem to="/shipments" label="Shipments" icon={Icons.Shipments} active={location.pathname.startsWith('/shipments')} />
          <SidebarItem to="/users" label="Users" icon={Icons.Users} active={location.pathname === '/users'} />
          <SidebarItem to="/products" label="Products" icon={Icons.Products} active={location.pathname === '/products'} />
          <SidebarItem to="/ports" label="Ports" icon={Icons.Ports} active={location.pathname === '/ports'} />
        </nav>

        <div className="p-4 border-t border-[#3B82F6]/30">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-100 hover:bg-red-600 hover:text-white transition-all duration-200"
          >
            {Icons.Logout}
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm">
          <div className="flex items-center">
            <h2 className="text-xl font-semibold text-gray-800">
              {location.pathname === '/' && 'Welcome Back, Admin'}
              {location.pathname.startsWith('/shipments') && 'Shipment Tracking'}
              {location.pathname === '/users' && 'User Management'}
              {location.pathname === '/products' && 'Product Catalog'}
              {location.pathname === '/ports' && 'Global Ports'}
            </h2>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative group">
              <button className="p-2 text-gray-400 hover:text-[#1E3A8A] transition-colors rounded-full hover:bg-gray-100">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
              </button>
            </div>
            <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900 leading-none">John Doe</p>
                <p className="text-xs text-gray-500 mt-1">Administrator</p>
              </div>
              <img src="https://picsum.photos/40/40" className="w-10 h-10 rounded-full border-2 border-[#FAD6C9]" alt="Avatar" />
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <section className="flex-grow p-8 overflow-y-auto custom-scrollbar">
          {children}
        </section>
      </main>
    </div>
  );
};
