
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, Table, Badge, Button } from '../components/UI';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { ShipmentStatus, ClearanceStatus } from '../types';

const ShipmentDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { 
    shipments, shipmentItems, history, 
    declarations, users, ports, products, hsCodes, countries,
    updateShipmentStatus, updateCustomsStatus, addShipmentItem
  } = useData();
  const { user: currentUser } = useAuth();
  
  const shipment = shipments.find(s => s.shipment_id === id);
  const [updating, setUpdating] = useState(false);
  const [showCargoForm, setShowCargoForm] = useState(false);
  const [cargoSaving, setCargoSaving] = useState(false);
  const [cargoForm, setCargoForm] = useState({ product_id: '', hs_code: '', quantity: '', declared_value: '' });

  if (!shipment) return <div className="p-8 text-center text-gray-500 font-bold">404: Shipment manifest not found</div>;

  const items = shipmentItems.filter(i => i.shipment_id === id);
  const shipmentHistory = history.filter(h => h.shipment_id === id).sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  const declaration = declarations.find(cd => cd.shipment_id === id);
  const exporter = users.find(u => u.user_id === shipment.exporter_id);
  const importer = users.find(u => u.user_id === shipment.importer_id);
  const originPort = ports.find(p => p.port_id === shipment.origin_port_id);
  const destPort = ports.find(p => p.port_id === shipment.destination_port_id);
  
  const originCountry = countries.find(c => c.country_id === originPort?.country_id);
  const destCountry = countries.find(c => c.country_id === destPort?.country_id);

  const isAgent = currentUser?.role === 'Customs Agent' || currentUser?.role === 'Admin';

  const handleStatusUpdate = (status: ShipmentStatus) => {
    setUpdating(true);
    updateShipmentStatus(shipment.shipment_id, status);
    setTimeout(() => setUpdating(false), 500);
  };

  const handleCustomsUpdate = (status: ClearanceStatus) => {
    updateCustomsStatus(shipment.shipment_id, status);
  };

  const handleAddCargo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cargoForm.product_id || !cargoForm.hs_code || !cargoForm.quantity || !cargoForm.declared_value) return;
    setCargoSaving(true);
    try {
      await addShipmentItem({
        shipment_id: shipment.shipment_id,
        product_id: cargoForm.product_id,
        hs_code: cargoForm.hs_code,
        quantity: Number(cargoForm.quantity),
        declared_value: Number(cargoForm.declared_value),
      });
      setCargoForm({ product_id: '', hs_code: '', quantity: '', declared_value: '' });
      setShowCargoForm(false);
    } finally {
      setCargoSaving(false);
    }
  };

  const getClearanceBadgeColor = (status: ClearanceStatus) => {
    switch (status) {
      case 'Approved': return 'green';
      case 'Rejected': return 'red';
      case 'Pending': return 'yellow';
      case 'Requires Revision': return 'peach';
      default: return 'gray';
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-3xl shadow-sm border border-gray-100 gap-4">
        <div className="flex items-center space-x-4">
          <Link to="/shipments" className="p-2 text-gray-400 hover:text-[#1E3A8A] rounded-xl hover:bg-gray-100 transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </Link>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">{id}</h1>
              <Badge color={
                shipment.status === 'Delivered' ? 'green' : 
                shipment.status === 'In Transit' ? 'blue' : 
                shipment.status === 'Created' ? 'peach' : 
                shipment.status === 'On Hold' ? 'yellow' : 'red'
              }>{shipment.status}</Badge>
            </div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Manifest ID • Created {shipment.shipment_date}</p>
          </div>
        </div>
        
        {isAgent && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex bg-gray-100 p-1 rounded-xl">
              {(['Created', 'In Transit', 'Delivered', 'On Hold'] as ShipmentStatus[]).map(status => (
                <button
                  key={status}
                  onClick={() => handleStatusUpdate(status)}
                  disabled={updating}
                  className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    shipment.status === status 
                    ? 'bg-[#1E3A8A] text-white shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Logistics & Items */}
        <div className="lg:col-span-2 space-y-8">
          <Card title="Operational Logistics Network">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="mt-1 p-3 bg-blue-50 text-blue-600 rounded-2xl">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 3.45L20.15 19H3.85L12 5.45zM11 16h2v2h-2v-2zm0-7h2v5h-2V9z" /></svg>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Load Port (Origin: {originCountry?.iso_code})</p>
                    <p className="font-bold text-gray-900 text-lg">{originPort?.port_name}</p>
                    <p className="text-sm font-medium text-[#3B82F6]">Exporter: {exporter?.username}</p>
                  </div>
                </div>
                <div className="w-px h-12 bg-gray-200 ml-7 border-dashed border"></div>
                <div className="flex items-start space-x-4">
                  <div className="mt-1 p-3 bg-green-50 text-green-600 rounded-2xl">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Discharge Port (Destination: {destCountry?.iso_code})</p>
                    <p className="font-bold text-gray-900 text-lg">{destPort?.port_name}</p>
                    <p className="text-sm font-medium text-[#1E3A8A]">Importer: {importer?.username}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex flex-col justify-between">
                 <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Primary Carrier</p>
                      <p className="text-xl font-black text-slate-800 tracking-tighter uppercase">{shipment.transport_mode} FREIGHT</p>
                    </div>
                    <div className="p-2 bg-white rounded-xl shadow-sm">🚢</div>
                 </div>
                 <div className="mt-8 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Trade Corridor</span>
                      <span className="font-bold text-slate-900">{originCountry?.iso_code} ➔ {destCountry?.iso_code}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Route ID</span>
                      <span className="font-bold text-slate-900">RT-{id?.slice(1)}</span>
                    </div>
                 </div>
              </div>
            </div>
          </Card>

          <Card title="Cargo Manifest (Items)">
            <Table headers={['Product Detail', 'HS Classification', 'Quantity', 'Valuation']}>
              {items.map((item) => {
                const product = products.find(p => p.product_id === item.product_id);
                return (
                  <tr key={item.shipment_item_id} className="hover:bg-gray-50 transition-all">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900">{product?.product_name || `Product #${item.product_id}`}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase">{product?.category}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-mono font-bold">{item.hs_code}</span>
                    </td>
                    <td className="px-6 py-4 text-gray-900 font-black text-sm">{item.quantity} Units</td>
                    <td className="px-6 py-4 text-[#1E3A8A] font-black">${item.declared_value.toLocaleString()}</td>
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-400 text-sm font-bold uppercase tracking-widest">
                    No cargo items declared — use the form below to add items
                  </td>
                </tr>
              )}
            </Table>

            {/* Add Cargo Item */}
            <div className="mt-4 px-6 pb-6">
              {!showCargoForm ? (
                <button
                  onClick={() => setShowCargoForm(true)}
                  className="flex items-center space-x-2 text-xs font-black text-[#3B82F6] uppercase tracking-widest hover:text-[#1E3A8A] transition-all"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                  <span>Add Cargo Item</span>
                </button>
              ) : (
                <form onSubmit={handleAddCargo} className="bg-gray-50 rounded-2xl border border-gray-100 p-5 space-y-4 animate-fadeIn">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">📦 New Cargo Line</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Product</label>
                      <select
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-bold text-gray-700 focus:ring-2 focus:ring-blue-400 outline-none"
                        value={cargoForm.product_id}
                        onChange={e => setCargoForm({...cargoForm, product_id: e.target.value})}
                        required
                      >
                        <option value="">Select Product</option>
                        {products.map(p => <option key={p.product_id} value={p.product_id}>{p.product_name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">HS Code</label>
                      <select
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-bold text-gray-700 focus:ring-2 focus:ring-blue-400 outline-none"
                        value={cargoForm.hs_code}
                        onChange={e => setCargoForm({...cargoForm, hs_code: e.target.value})}
                        required
                      >
                        <option value="">Select HS Code</option>
                        {hsCodes.map(h => <option key={h.hs_code} value={h.hs_code}>{h.hs_code} – {h.description}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Quantity (Units)</label>
                      <input
                        type="number" min="1"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-bold text-gray-700 focus:ring-2 focus:ring-blue-400 outline-none"
                        value={cargoForm.quantity}
                        onChange={e => setCargoForm({...cargoForm, quantity: e.target.value})}
                        placeholder="e.g. 50"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Declared Value (USD)</label>
                      <input
                        type="number" min="0" step="0.01"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-bold text-gray-700 focus:ring-2 focus:ring-blue-400 outline-none"
                        value={cargoForm.declared_value}
                        onChange={e => setCargoForm({...cargoForm, declared_value: e.target.value})}
                        placeholder="e.g. 2500"
                        required
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline" size="sm" type="button" className="text-xs font-black" onClick={() => setShowCargoForm(false)}>Cancel</Button>
                    <Button variant="primary" size="sm" type="submit" className="text-xs font-black" disabled={cargoSaving}>
                      {cargoSaving ? 'Saving...' : 'Add to Manifest'}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Customs Compliance */}
        <div className="space-y-8">
          <Card title="Customs Compliance">
            <div className="space-y-6">
              <div className={`p-4 rounded-2xl border ${declaration?.clearance_status === 'Rejected' ? 'border-red-200 bg-red-50' : 'border-gray-100 bg-gray-50/50'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Global Trade Clearance</p>
                    <h4 className="text-sm font-bold text-gray-900">Customs Declaration Status</h4>
                  </div>
                  <Badge color={getClearanceBadgeColor(declaration?.clearance_status || 'Pending')}>
                    {declaration?.clearance_status || 'Pending'}
                  </Badge>
                </div>
                {declaration?.clearance_status === 'Rejected' && (
                  <div className="mb-4 p-3 bg-white/60 rounded-xl border border-red-100 flex items-start space-x-2">
                    <span className="text-red-500">⚠️</span>
                    <p className="text-[11px] text-red-700 font-medium">
                      Declined: Non-compliant with regulatory standards.
                    </p>
                  </div>
                )}
                {isAgent && (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 py-2 text-xs font-bold" onClick={() => handleCustomsUpdate('Approved')}>Approve Clearance</Button>
                    <Button variant="danger" size="sm" className="flex-1 py-2 text-xs font-bold shadow-sm" onClick={() => handleCustomsUpdate('Rejected')}>Reject Clearance</Button>
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-gray-100">
               <div className="flex items-center space-x-3 p-4 bg-blue-50/50 rounded-2xl">
                 <div className="text-xl">🏛️</div>
                 <div>
                   <p className="text-[10px] font-black text-blue-800 uppercase tracking-widest">Regulatory Governance</p>
                   <p className="text-[11px] text-blue-900 font-medium">
                     Clearance must be "Approved" for final release and transport deployment.
                   </p>
                 </div>
               </div>
            </div>
          </Card>

          <Card title="Operational Timeline">
            <div className="space-y-8 pt-2">
              {shipmentHistory.map((h, idx) => (
                <div key={h.history_id} className="relative flex items-start space-x-4">
                  {idx !== shipmentHistory.length - 1 && (
                    <div className="absolute left-[9px] top-6 w-0.5 h-12 bg-gray-100"></div>
                  )}
                  <div className={`mt-1.5 w-5 h-5 rounded-full border-4 flex-shrink-0 ${
                    idx === 0 ? 'bg-[#3B82F6] border-blue-100 ring-4 ring-blue-50' : 'bg-white border-gray-200'
                  }`}></div>
                  <div className="flex-grow">
                    <div className="flex justify-between items-start">
                      <p className={`text-sm font-black ${idx === 0 ? 'text-[#1E3A8A]' : 'text-gray-500'}`}>{h.status}</p>
                      <span className="text-[10px] font-bold text-gray-300">{h.updated_at.split(' ')[1]}</span>
                    </div>
                    <p className="text-[10px] font-bold text-gray-400 mt-0.5">{h.updated_at.split(' ')[0]}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ShipmentDetails;
