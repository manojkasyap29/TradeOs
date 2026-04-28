
import React from 'react';
import Dashboard from './Dashboard';

const ExporterDashboard: React.FC = () => {
  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Exporter Command Center</h1>
      </div>
      <Dashboard />
    </div>
  );
};

export default ExporterDashboard;
