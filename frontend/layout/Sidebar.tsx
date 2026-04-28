
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SidebarItem = ({ to, label, icon, active }: { to: string, label: string, icon: React.ReactNode, active: boolean }) => (
  <Link 
    to={to} 
    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      active 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' 
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium text-sm">{label}</span>
  </Link>
);

const Icons = {
  Analytics: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
  Users: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
  Ports: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
  Products: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>,
  Shipments: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>,
  HSCodes: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>,
  Countries: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  Home: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  Documents: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
};

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const renderLinks = () => {
    switch (user.role) {
      case 'Admin':
        return (
          <>
            <SidebarItem to="/admin" label="System Analytics" icon={Icons.Analytics} active={location.pathname === '/admin'} />
            <SidebarItem to="/admin/users" label="Users Management" icon={Icons.Users} active={location.pathname === '/admin/users'} />
            <SidebarItem to="/admin/countries" label="Countries" icon={Icons.Countries} active={location.pathname === '/admin/countries'} />
            <SidebarItem to="/admin/ports" label="Ports" icon={Icons.Ports} active={location.pathname === '/admin/ports'} />
            <SidebarItem to="/admin/products" label="Products" icon={Icons.Products} active={location.pathname === '/admin/products'} />
            <SidebarItem to="/admin/hscodes" label="HS Codes" icon={Icons.HSCodes} active={location.pathname === '/admin/hscodes'} />
            <div className="pt-4 pb-2 px-4">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Operations</p>
            </div>
            <SidebarItem to="/shipments" label="All Shipments" icon={Icons.Shipments} active={location.pathname === '/shipments'} />
            <SidebarItem to="/tracking" label="Global Tracking" icon={Icons.Analytics} active={location.pathname === '/tracking'} />
          </>
        );
      case 'Customer':
        return (
          <>
            <SidebarItem to="/dashboard" label="Overview" icon={Icons.Home} active={location.pathname === '/dashboard'} />
            <SidebarItem to="/shipments" label="My Shipments" icon={Icons.Shipments} active={location.pathname === '/shipments'} />
            <SidebarItem to="/tracking" label="Track Goods" icon={Icons.Analytics} active={location.pathname === '/tracking'} />
            <SidebarItem to="/documents" label="Document Hub" icon={Icons.Documents} active={location.pathname === '/documents'} />
          </>
        );
      case 'Customs Agent':
        return (
          <>
            <SidebarItem to="/agent-dashboard" label="Agent Overview" icon={Icons.Home} active={location.pathname === '/agent-dashboard'} />
            <SidebarItem to="/shipments" label="Assigned Shipments" icon={Icons.Shipments} active={location.pathname === '/shipments'} />
            <SidebarItem to="/tracking" label="Update Status" icon={Icons.Analytics} active={location.pathname === '/tracking'} />
            <SidebarItem to="/documents" label="Verification Vault" icon={Icons.Documents} active={location.pathname === '/documents'} />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <aside className="w-64 flex-shrink-0 text-white flex flex-col bg-[#0F172A]">
      <div className="p-6 border-b border-white/5 flex items-center space-x-3">
        <div className="flex-shrink-0">
           <img src="/icon.png" className="w-10 h-10 object-contain" alt="Logo" />
        </div>
        <span className="text-xl font-extrabold tracking-tight text-slate-50">TradeOS</span>
      </div>
      
      <nav className="flex-grow p-4 space-y-2 overflow-y-auto custom-scrollbar">
        {renderLinks()}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button 
          onClick={logout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-100 hover:bg-red-600 hover:text-white transition-all duration-200"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
          <span className="font-medium text-sm text-left">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
