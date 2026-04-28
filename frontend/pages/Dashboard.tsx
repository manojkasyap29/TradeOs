
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Badge } from '../components/UI';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

const Dashboard: React.FC = () => {
  const { shipments } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const roleFilteredShipments = shipments.filter(s => {
    if (user?.role === 'Customer') return s.exporter_id === user.user_id || s.importer_id === user.user_id;
    return true;
  });

  const exports = roleFilteredShipments.filter(s => s.exporter_id === user?.user_id);
  const imports = roleFilteredShipments.filter(s => s.importer_id === user?.user_id);

  const stats = [
    { label: user?.role === 'Customer' ? 'Total Trade Volume' : 'Total Manifests', value: roleFilteredShipments.length, icon: '📦', color: 'blue' },
    { label: 'Active In Transit', value: roleFilteredShipments.filter(s => s.status === 'In Transit').length, icon: '🚢', color: 'yellow' },
    { label: 'Cleared Goods', value: roleFilteredShipments.filter(s => s.status === 'Delivered').length, icon: '✅', color: 'peach' },
    { label: 'Flagged / Hold', value: roleFilteredShipments.filter(s => s.status === 'On Hold').length, icon: '⚠️', color: 'red' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center space-x-4 transition-all hover:shadow-md">
            <div className={`w-12 h-12 flex items-center justify-center rounded-2xl text-2xl ${
              stat.color === 'blue' ? 'bg-blue-50' : 
              stat.color === 'yellow' ? 'bg-yellow-50' : 
              stat.color === 'peach' ? 'bg-[#FAD6C9]/30' : 'bg-red-50'
            }`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-2xl font-black text-gray-900 leading-none mt-1">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Operational Split">
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 rounded-2xl bg-blue-50/50 border border-blue-50">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-bold text-blue-900">Outbound Exports</span>
              </div>
              <Badge color="blue">{exports.length} Shipments</Badge>
            </div>
            <div className="flex justify-between items-center p-4 rounded-2xl bg-peach-50/50 border border-[#FAD6C9]/50">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-[#FAD6C9] rounded-full"></div>
                <span className="text-sm font-bold text-[#1E3A8A]">Inbound Imports</span>
              </div>
              <Badge color="peach">{imports.length} Shipments</Badge>
            </div>
          </div>
        </Card>
        
        <Card title="Authorized Quick Actions" className="bg-[#1E3A8A] border-none flex flex-col justify-center text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 transition-all group-hover:scale-110"></div>
          <div className="relative z-10 grid grid-cols-1 gap-4">
            {user?.role === 'Customer' ? (
              <div className="flex flex-col space-y-3">
                <button 
                  onClick={() => navigate('/shipments?create=true')}
                  className="p-6 bg-white/10 rounded-2xl hover:bg-white/20 transition-all text-white text-sm font-black flex items-center justify-center space-x-4 border border-white/10 shadow-lg"
                >
                  <span className="text-2xl">📤</span>
                  <span className="tracking-tight uppercase">Initiate Export Journey</span>
                </button>
                <button 
                  onClick={() => navigate('/documents')}
                  className="p-4 bg-blue-500/20 rounded-2xl hover:bg-blue-500/30 transition-all text-white text-xs font-bold flex items-center justify-center space-x-3"
                >
                  <span className="text-xl">📋</span>
                  <span className="tracking-tight uppercase">Review Import Docs</span>
                </button>
              </div>
            ) : (
              <button 
                onClick={() => navigate('/tracking')}
                className="p-6 bg-white/10 rounded-2xl hover:bg-white/20 transition-all text-white text-sm font-black flex items-center justify-center space-x-4 border border-white/10 shadow-lg"
              >
                <span className="text-2xl">🔍</span>
                <span className="tracking-tight uppercase">Global Oversight Track</span>
              </button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
