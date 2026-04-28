
import React from 'react';
import { Sidebar } from './Sidebar';
import { useAuth } from '../context/AuthContext';

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      <Sidebar />
      <main className="flex-grow flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm">
          <div className="flex items-center space-x-3">
            <img src="/icon.png" className="w-8 h-8 object-contain" alt="Logo" />
            <h2 className="text-xl font-bold text-slate-800 uppercase tracking-widest text-[10px]">
              {user?.role} Portal
            </h2>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-bold text-slate-900 leading-none">{user?.username}</p>
              <p className="text-xs text-slate-500 mt-1">{user?.role}</p>
            </div>
            <img src={`https://ui-avatars.com/api/?name=${user?.username}&background=E0E7FF&color=4F46E5`} className="w-10 h-10 rounded-full border-2 border-indigo-100" alt="Avatar" />
          </div>
        </header>
        <section className="flex-grow p-8 overflow-y-auto custom-scrollbar">
          {children}
        </section>
      </main>
    </div>
  );
};
