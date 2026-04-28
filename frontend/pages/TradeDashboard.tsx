
import React from 'react';
import Dashboard from './Dashboard';
import { useAuth } from '../context/AuthContext';

const TradeDashboard: React.FC = () => {
  const { user } = useAuth();
  
  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          {/* Fixed: 'Exporter' is not a valid Role value. Using 'Customer' as the primary role. */}
          {user?.role === 'Customer' ? 'Trade Command Center' : 'System Overview'}
        </h1>
      </div>
      <Dashboard />
    </div>
  );
};

export default TradeDashboard;
