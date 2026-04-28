
import React, { useState } from 'react';
import { Card, Table, Badge, Button } from '../components/UI';
import { useData } from '../context/DataContext';
import { HSCode } from '../types';

const HSCodes: React.FC = () => {
  const { hsCodes, addHSCode } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<Partial<HSCode>>({});

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addHSCode(form as HSCode);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Governance: HS Codes</h1>
          <p className="text-gray-500 text-sm font-medium">Harmonized System tariff database</p>
        </div>
        <Button variant="primary" onClick={() => setIsModalOpen(true)}>Add Tariff Entry</Button>
      </div>

      <Card className="border-none shadow-md overflow-hidden">
        <Table headers={['HS Code', 'Description', 'Duty Rate', 'Status']}>
          {hsCodes.map(h => (
            <tr key={h.hs_code} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-4 font-mono text-sm font-bold text-blue-600">{h.hs_code}</td>
              <td className="px-6 py-4 text-sm text-gray-600 line-clamp-1">{h.description}</td>
              <td className="px-6 py-4 font-bold text-gray-800">{(h.duty_rate * 100).toFixed(1)}%</td>
              <td className="px-6 py-4"><Badge color="peach">Standard Tariff</Badge></td>
            </tr>
          ))}
        </Table>
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Register HS Tariff</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">HS Code (e.g. 8481.80)</label>
                <input 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#3B82F6] outline-none"
                  onChange={e => setForm({...form, hs_code: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Duty Rate (Decimal, e.g. 0.05)</label>
                <input 
                  type="number"
                  step="0.01"
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#3B82F6] outline-none"
                  onChange={e => setForm({...form, duty_rate: parseFloat(e.target.value)})}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Official Description</label>
                <textarea 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#3B82F6] outline-none min-h-[100px]"
                  onChange={e => setForm({...form, description: e.target.value})}
                  required
                />
              </div>
              <div className="flex space-x-3 pt-6 border-t border-gray-100">
                <Button variant="outline" className="flex-1" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button variant="primary" className="flex-1" type="submit">Publish Tariff</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HSCodes;
