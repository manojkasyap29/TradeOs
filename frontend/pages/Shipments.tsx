
import React, { useState, useEffect } from 'react';
import { Card, Table, Badge, Button } from '../components/UI';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Link, useSearchParams } from 'react-router-dom';
import { Shipment, HSCode } from '../types';

const Shipments: React.FC = () => {
  const { shipments, ports, users, products, hsCodes, addShipment } = useData();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState('');
  const [activeTab, setActiveTab] = useState<'exports' | 'imports'>('exports');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Customers for selection (excluding self)
  const customers = users.filter(u => u.role === 'Customer' && u.user_id !== user?.user_id);

  const [newShipment, setNewShipment] = useState<Partial<Shipment>>({
    transport_mode: 'Sea',
    status: 'Created',
    importer_id: '',
    origin_port_id: '',
    destination_port_id: ''
  });

  // Cargo item state
  const [cargoItem, setCargoItem] = useState<{
    product_id: string; hs_code: string; quantity: string; declared_value: string;
  }>({ product_id: '', hs_code: '', quantity: '', declared_value: '' });

  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      setIsModalOpen(true);
    }
  }, [searchParams]);

  // Derived filtered lists
  const filteredAll = shipments.filter(s => {
    const matchesFilter = s.shipment_id.toLowerCase().includes(filter.toLowerCase()) ||
                          s.status.toLowerCase().includes(filter.toLowerCase());
    return matchesFilter;
  });

  const exportedShipments = filteredAll.filter(s => s.exporter_id === user?.user_id);
  const importedShipments = filteredAll.filter(s => s.importer_id === user?.user_id);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShipment.importer_id || !newShipment.origin_port_id || !newShipment.destination_port_id) {
      alert("Please complete all manifest fields.");
      return;
    }
    if (!cargoItem.product_id || !cargoItem.hs_code || !cargoItem.quantity || !cargoItem.declared_value) {
      alert("Please fill in all cargo details.");
      return;
    }

    const shipment: Omit<Shipment, 'shipment_id'> = {
      shipment_date: new Date().toISOString().split('T')[0],
      exporter_id: user?.user_id || '',
      importer_id: newShipment.importer_id!,
      origin_port_id: newShipment.origin_port_id!,
      destination_port_id: newShipment.destination_port_id!,
      transport_mode: 'Sea',
      status: 'Created',
    };

    const cargo = [{
      product_id: cargoItem.product_id,
      hs_code: cargoItem.hs_code,
      quantity: Number(cargoItem.quantity),
      declared_value: Number(cargoItem.declared_value),
    }];

    addShipment(shipment, cargo);
    setIsModalOpen(false);
    setActiveTab('exports');
    setNewShipment({ transport_mode: 'Sea', status: 'Created', importer_id: '', origin_port_id: '', destination_port_id: '' });
    setCargoItem({ product_id: '', hs_code: '', quantity: '', declared_value: '' });
  };

  const renderShipmentRow = (shipment: Shipment) => {
    const originPort = ports.find(p => p.port_id === shipment.origin_port_id);
    const destPort = ports.find(p => p.port_id === shipment.destination_port_id);
    const partner = activeTab === 'exports' 
      ? users.find(u => u.user_id === shipment.importer_id)
      : users.find(u => u.user_id === shipment.exporter_id);

    return (
      <tr key={shipment.shipment_id} className="hover:bg-blue-50/30 transition-all border-b border-gray-50 last:border-0">
        <td className="px-6 py-5 whitespace-nowrap">
          <div className="flex flex-col">
            <span className="text-sm font-black text-[#1E3A8A] tracking-tighter">{shipment.shipment_id}</span>
            <span className="text-[10px] font-bold text-gray-400 uppercase">{shipment.shipment_date}</span>
          </div>
        </td>
        <td className="px-6 py-5">
          <div className="flex items-center space-x-3">
            <div className="flex flex-col min-w-[80px]">
               <span className="text-xs font-bold text-gray-800 truncate max-w-[120px]">{originPort?.port_name || 'N/A'}</span>
               <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Origin</span>
            </div>
            <svg className="w-4 h-4 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            <div className="flex flex-col min-w-[80px]">
               <span className="text-xs font-bold text-gray-800 truncate max-w-[120px]">{destPort?.port_name || 'N/A'}</span>
               <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Destination</span>
            </div>
          </div>
        </td>
        <td className="px-6 py-5">
           <div className="flex flex-col">
             <span className="text-xs font-bold text-gray-700">{partner?.username || 'Unknown Partner'}</span>
             <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">
               {activeTab === 'exports' ? 'Consignee' : 'Shipper'}
             </span>
           </div>
        </td>
        <td className="px-6 py-5">
          <Badge color={
            shipment.status === 'Delivered' ? 'green' : 
            shipment.status === 'In Transit' ? 'blue' : 
            shipment.status === 'Created' ? 'peach' : 'yellow'
          }>
            {shipment.status}
          </Badge>
        </td>
        <td className="px-6 py-5 text-right">
          <Link 
            to={`/shipments/${shipment.shipment_id}`} 
            className="inline-flex items-center px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-black text-[#3B82F6] hover:bg-[#3B82F6] hover:text-white hover:border-[#3B82F6] transition-all shadow-sm"
          >
            Track & Details
          </Link>
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-2xl font-black text-[#1E3A8A] tracking-tight">Shipment Manifests</h1>
          <p className="text-sm text-gray-500 font-medium">Manage your global trade flow and cargo status</p>
        </div>
        
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="relative flex-grow md:w-64">
            <input 
              type="text" 
              placeholder="Search IDs..." 
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-100 bg-white shadow-sm focus:ring-2 focus:ring-[#3B82F6] outline-none transition-all"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            <svg className="w-5 h-5 absolute left-3.5 top-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          {user?.role === 'Customer' && (
            <Button 
              variant="primary" 
              className="shadow-xl shadow-blue-900/10 h-12 px-6 rounded-2xl"
              onClick={() => setIsModalOpen(true)}
            >
              <span className="mr-2">📤</span> New Export
            </Button>
          )}
        </div>
      </div>

      {user?.role === 'Customer' ? (
        <div className="space-y-6">
          {/* Tabs for Split View */}
          <div className="flex space-x-1 bg-gray-100 p-1.5 rounded-2xl w-full max-w-sm">
            <button 
              onClick={() => setActiveTab('exports')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'exports' ? 'bg-white text-[#1E3A8A] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Exported ({exportedShipments.length})
            </button>
            <button 
              onClick={() => setActiveTab('imports')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'imports' ? 'bg-white text-[#1E3A8A] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Imported ({importedShipments.length})
            </button>
          </div>

          <Card className="border-none shadow-sm overflow-hidden rounded-3xl">
            <Table headers={['Manifest ID', 'Trade Corridor', activeTab === 'exports' ? 'Consignee' : 'Shipper', 'Status', 'Action']}>
              {(activeTab === 'exports' ? exportedShipments : importedShipments).map(renderShipmentRow)}
              {(activeTab === 'exports' ? exportedShipments : importedShipments).length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400 font-bold uppercase tracking-widest bg-gray-50/50">
                    No {activeTab} recorded in system
                  </td>
                </tr>
              )}
            </Table>
          </Card>
        </div>
      ) : (
        <Card className="border-none shadow-sm overflow-hidden rounded-3xl">
          <Table headers={['Manifest ID', 'Corridor', 'Mode', 'Type', 'Status', 'Action']}>
            {filteredAll.map((shipment) => renderShipmentRow(shipment))}
          </Table>
        </Card>
      )}

      {/* Create Export Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E3A8A]/40 backdrop-blur-md p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-xl p-10 shadow-2xl border border-white/20 animate-scaleUp">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-black text-[#1E3A8A] tracking-tight">Declare New Export</h2>
                <p className="text-sm text-gray-400 font-medium">Initiate a cross-border cargo journey to a partner</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-300 hover:text-gray-600 transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Consignee (Destination Partner)</label>
                <select 
                  className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                  value={newShipment.importer_id || ''}
                  onChange={e => setNewShipment({...newShipment, importer_id: e.target.value})}
                  required
                >
                  <option value="">Select Recipient Customer</option>
                  {customers.map(c => <option key={c.user_id} value={c.user_id}>{c.username} ({c.address_city})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Loading Port (Origin)</label>
                  <select 
                    className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                    value={newShipment.origin_port_id || ''}
                    onChange={e => setNewShipment({...newShipment, origin_port_id: e.target.value})}
                    required
                  >
                    <option value="">Select Port</option>
                    {ports.map(p => <option key={p.port_id} value={p.port_id}>{p.port_name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Discharge Port (Dest.)</label>
                  <select 
                    className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                    value={newShipment.destination_port_id || ''}
                    onChange={e => setNewShipment({...newShipment, destination_port_id: e.target.value})}
                    required
                  >
                    <option value="">Select Port</option>
                    {ports.map(p => <option key={p.port_id} value={p.port_id}>{p.port_name}</option>)}
                  </select>
                </div>
              </div>
              
              {/* ─── Cargo Manifest ─────────────────────────── */}
              <div className="bg-gray-50 rounded-3xl border border-gray-100 p-6 space-y-4">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">📦 Cargo Manifest (Shipment Items)</p>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Product</label>
                  <select
                    className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-white focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                    value={cargoItem.product_id}
                    onChange={e => {
                      const prod = products.find(p => p.product_id === e.target.value);
                      setCargoItem({ ...cargoItem, product_id: e.target.value, hs_code: '' });
                    }}
                    required
                  >
                    <option value="">Select Product</option>
                    {products.map(p => <option key={p.product_id} value={p.product_id}>{p.product_name} ({p.category})</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">HS Code</label>
                  <select
                    className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-white focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                    value={cargoItem.hs_code}
                    onChange={e => setCargoItem({ ...cargoItem, hs_code: e.target.value })}
                    required
                  >
                    <option value="">Select HS Code</option>
                    {hsCodes.map(h => <option key={h.hs_code} value={h.hs_code}>{h.hs_code} – {h.description}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Quantity (Units)</label>
                    <input
                      type="number" min="1"
                      className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-white focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                      value={cargoItem.quantity}
                      onChange={e => setCargoItem({ ...cargoItem, quantity: e.target.value })}
                      placeholder="e.g. 100"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Declared Value (USD)</label>
                    <input
                      type="number" min="0" step="0.01"
                      className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-white focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                      value={cargoItem.declared_value}
                      onChange={e => setCargoItem({ ...cargoItem, declared_value: e.target.value })}
                      placeholder="e.g. 5000"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex space-x-4 pt-4">
                <Button variant="outline" className="flex-1 h-14 rounded-2xl font-black uppercase text-xs" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button variant="primary" className="flex-1 h-14 rounded-2xl font-black uppercase text-xs shadow-xl shadow-blue-900/20" type="submit">Confirm Export Manifest</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shipments;
