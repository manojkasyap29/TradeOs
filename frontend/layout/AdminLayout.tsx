
import React from 'react';
import { Sidebar } from './Sidebar';
import { useAuth } from '../context/AuthContext';

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-grow flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm">
          <div className="flex items-center space-x-3">
            <img src="/icon.png" className="w-8 h-8 object-contain" alt="Logo" />
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">
              Trade Governance terminal
            </h2>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-3 py-1 bg-slate-100 rounded-full">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-bold text-slate-600 uppercase">System Integrity: OK</span>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-slate-900 leading-none">{user?.username}</p>
              <p className="text-[10px] text-slate-500 mt-1 font-bold uppercase tracking-tighter">Super Admin</p>
            </div>
            <div className="w-10 h-10 rounded-full border-2 border-slate-200 bg-slate-800 flex items-center justify-center text-white font-bold text-sm">
              AD
            </div>
          </div>
        </header>
        <section className="flex-grow p-8 overflow-y-auto custom-scrollbar">
          {children}
        </section>
      </main>
    </div>
  );
};
