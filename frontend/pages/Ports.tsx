
import React, { useState } from 'react';
import { Card, Table, Badge, Button } from '../components/UI';
import { useData } from '../context/DataContext';
import { Port } from '../types';

const Ports: React.FC = () => {
  const { ports, countries, addPort } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<Partial<Port>>({ transport_type: 'Sea' });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newPort: Port = {
      ...form,
      port_id: `P${Math.floor(Math.random() * 1000)}`,
    } as Port;
    addPort(newPort);
    setIsModalOpen(false);
    setForm({ transport_type: 'Sea' });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-[#1E3A8A] tracking-tight">Global Port Network</h1>
          <p className="text-sm text-gray-500 font-medium">Critical trade infrastructure terminal management</p>
        </div>
        <Button variant="primary" className="rounded-2xl" onClick={() => setIsModalOpen(true)}>Add Port Facility</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ports.map(port => {
          const country = countries.find(c => c.country_id === port.country_id);
          return (
            <Card key={port.port_id} className="hover:shadow-lg transition-all border-none shadow-sm rounded-3xl p-8 bg-white group">
              <div className="flex justify-between items-start mb-6">
                <div className="p-4 bg-blue-50 text-[#1E3A8A] rounded-2xl text-2xl group-hover:bg-[#1E3A8A] group-hover:text-white transition-colors shadow-sm">
                  🚢
                </div>
                <Badge color="blue">Primary Terminal</Badge>
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-1">{port.port_name}</h3>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">
                {country?.country_name} ({country?.iso_code})
              </p>
              <div className="flex items-center justify-between text-[10px] text-gray-300 font-black border-t border-gray-50 pt-4 uppercase tracking-tighter">
                <div className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                  <span>Operational</span>
                </div>
                <span className="font-mono">{port.port_id}</span>
              </div>
            </Card>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E3A8A]/40 backdrop-blur-md p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md p-10 shadow-2xl border border-white/20 animate-scaleUp">
            <h2 className="text-2xl font-black text-[#1E3A8A] tracking-tight mb-2">New Port Facility</h2>
            <p className="text-sm text-gray-400 font-medium mb-8">Register a maritime logistics hub node</p>
            <form onSubmit={handleAdd} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Terminal Name</label>
                <input 
                  className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                  onChange={e => setForm({...form, port_name: e.target.value})}
                  required
                  placeholder="e.g. Port of Rotterdam"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Territory</label>
                <select 
                  className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                  onChange={e => setForm({...form, country_id: e.target.value})}
                  required
                >
                  <option value="">Select Country</option>
                  {countries.map(c => <option key={c.country_id} value={c.country_id}>{c.country_name}</option>)}
                </select>
              </div>
              <div className="flex space-x-3 pt-6 border-t border-gray-100">
                <Button variant="outline" className="flex-1 h-14 rounded-2xl font-black uppercase text-xs" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button variant="primary" className="flex-1 h-14 rounded-2xl font-black uppercase text-xs shadow-xl shadow-blue-900/10" type="submit">Publish Node</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Ports;
