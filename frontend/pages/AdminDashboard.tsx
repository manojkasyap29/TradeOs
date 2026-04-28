
import React from 'react';
import { Card } from '../components/UI';
import Dashboard from './Dashboard';

const AdminDashboard: React.FC = () => {
  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">System Analytics</h1>
          <p className="text-slate-500 text-sm">Real-time global trade operations oversight</p>
        </div>
        <div className="flex space-x-3">
            <div className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 shadow-sm flex items-center">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
              Frankfurt Region
            </div>
        </div>
      </div>
      
      {/* Reusing common dashboard metrics, but wrapped in Admin view */}
      <Dashboard />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="System Performance" className="border-none shadow-md">
           <div className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500">API Response Time</span>
                <span className="font-bold text-green-600">14ms</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-[15%]"></div>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500">Database Load</span>
                <span className="font-bold text-slate-800">22%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-[22%]"></div>
              </div>
           </div>
        </Card>
        <Card title="Security Events" className="border-none shadow-md">
           <div className="space-y-3 font-mono text-[10px] text-slate-500 bg-slate-50 p-4 rounded-xl">
              <p><span className="text-blue-600">[AUTH]</span> 2024-03-10 14:05 - Session refresh agent1.</p>
              <p><span className="text-green-600">[NODE]</span> 2024-03-10 14:10 - Handshake successful (P2P-882).</p>
              <p><span className="text-slate-400">[INFO]</span> 2024-03-10 14:12 - HS Code DB synchronized.</p>
           </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
