
import React from 'react';
import { Card, Badge, Button } from '../components/UI';
import { useData } from '../context/DataContext';

const AgentDashboard: React.FC = () => {
  const { declarations } = useData();
  
  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Agent Oversight</h1>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-yellow-50 border-yellow-100">
            <p className="text-sm font-bold text-yellow-800 uppercase">Pending Review</p>
            <p className="text-3xl font-black text-yellow-900 mt-2">{declarations.filter(d => d.clearance_status === 'Pending').length}</p>
          </Card>
          <Card className="bg-green-50 border-green-100">
            <p className="text-sm font-bold text-green-800 uppercase">Cleared</p>
            <p className="text-3xl font-black text-green-900 mt-2">{declarations.filter(d => d.clearance_status === 'Approved').length}</p>
          </Card>
          <Card className="bg-red-50 border-red-100">
            <p className="text-sm font-bold text-red-800 uppercase">Flagged Items</p>
            <p className="text-3xl font-black text-red-900 mt-2">{declarations.filter(d => d.clearance_status === 'Rejected').length}</p>
          </Card>
      </div>

      <Card title="Declarations Requiring Attention">
         <div className="space-y-4">
           {declarations.filter(d => d.clearance_status === 'Pending').map(d => (
             <div key={d.declaration_id} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-all">
                <div>
                   <p className="font-bold text-gray-900">Declaration {d.declaration_id}</p>
                   <p className="text-xs text-gray-500 uppercase">Shipment: {d.shipment_id}</p>
                </div>
                <div className="flex items-center space-x-3">
                   <Badge color="yellow">{d.clearance_status}</Badge>
                   <Button variant="outline" size="sm">Verify Documents</Button>
                </div>
             </div>
           ))}
         </div>
      </Card>
    </div>
  );
};

export default AgentDashboard;
