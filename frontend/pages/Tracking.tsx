
import React, { useState } from 'react';
import { Card, Badge, Button } from '../components/UI';
import { useData } from '../context/DataContext';

const Tracking: React.FC = () => {
  const { shipments, history } = useData();
  const [searchId, setSearchId] = useState('');
  const [trackedShipment, setTrackedShipment] = useState<any>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const found = shipments.find(s => s.shipment_id.toUpperCase() === searchId.toUpperCase());
    setTrackedShipment(found || 'not_found');
  };

  const steps = ['Created', 'In Transit', 'Delivered'];
  const getStepStatus = (step: string) => {
    if (!trackedShipment || trackedShipment === 'not_found') return 'pending';
    const currentIndex = steps.indexOf(trackedShipment.status);
    const stepIndex = steps.indexOf(step);
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'pending';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-black text-[#1E3A8A] tracking-tight">Real-Time Cargo Tracking</h1>
        <p className="text-gray-500 font-medium">Enter your manifest ID to view live transit progress</p>
        
        <form onSubmit={handleSearch} className="relative max-w-lg mx-auto mt-8">
          <input 
            type="text" 
            placeholder="e.g. S1001" 
            className="w-full pl-6 pr-32 py-4 rounded-2xl border-2 border-gray-100 bg-white shadow-xl focus:ring-4 focus:ring-blue-50 focus:border-[#3B82F6] outline-none transition-all text-lg font-bold"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
          />
          <button 
            type="submit"
            className="absolute right-2 top-2 bottom-2 px-6 bg-[#1E3A8A] text-white rounded-xl font-bold hover:bg-[#3B82F6] transition-all"
          >
            Track
          </button>
        </form>
      </div>

      {trackedShipment === 'not_found' && (
        <Card className="border-red-100 bg-red-50 text-center py-12">
          <div className="text-4xl mb-4">🚫</div>
          <h3 className="text-lg font-bold text-red-900">Manifest Not Found</h3>
          <p className="text-red-600">Please check the ID and try again.</p>
        </Card>
      )}

      {trackedShipment && trackedShipment !== 'not_found' && (
        <div className="space-y-8 animate-scaleUp">
          <Card>
            <div className="flex justify-between items-center mb-12">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Tracking ID</p>
                <h2 className="text-2xl font-black text-[#1E3A8A]">{trackedShipment.shipment_id}</h2>
              </div>
              <Badge color={trackedShipment.status === 'Delivered' ? 'green' : 'blue'}>
                {trackedShipment.status}
              </Badge>
            </div>

            {/* Visual Stepper */}
            <div className="relative flex justify-between">
              {/* Line */}
              <div className="absolute top-5 left-0 w-full h-1 bg-gray-100 -z-10"></div>
              <div 
                className="absolute top-5 left-0 h-1 bg-[#3B82F6] transition-all duration-1000 -z-10"
                style={{ width: trackedShipment.status === 'Created' ? '0%' : trackedShipment.status === 'In Transit' ? '50%' : '100%' }}
              ></div>

              {steps.map((step, idx) => {
                const status = getStepStatus(step);
                return (
                  <div key={step} className="flex flex-col items-center text-center space-y-3">
                    <div className={`w-10 h-10 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${
                      status === 'completed' ? 'bg-[#3B82F6] border-blue-100 text-white' :
                      status === 'current' ? 'bg-white border-[#3B82F6] text-[#3B82F6] shadow-lg ring-4 ring-blue-50' :
                      'bg-white border-gray-100 text-gray-300'
                    }`}>
                      {status === 'completed' ? '✓' : idx + 1}
                    </div>
                    <div>
                      <p className={`text-xs font-black uppercase tracking-tight ${status === 'pending' ? 'text-gray-300' : 'text-[#1E3A8A]'}`}>
                        {step}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card title="Latest Manifest Event">
               <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                    <p className="text-[10px] font-black text-blue-800 uppercase mb-1">Current Milestone</p>
                    <p className="text-sm font-bold text-blue-900">Carrier confirmed vessel departure from original terminal.</p>
                  </div>
                  <div className="flex items-center space-x-3 text-xs text-gray-400">
                    <span>🕒 Last update: {trackedShipment.shipment_date}</span>
                  </div>
               </div>
            </Card>
            <Card title="Destination Node">
               <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-[#FAD6C9]/30 rounded-2xl flex items-center justify-center text-2xl">📍</div>
                  <div>
                    <p className="text-sm font-black text-gray-900">Expected Arrival</p>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Terminal Release: 5-7 Days</p>
                  </div>
               </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tracking;
