
import React, { useState } from 'react';
import { Card, Table, Badge, Button } from '../components/UI';
import { useData } from '../context/DataContext';
import { Country } from '../types';

const Countries: React.FC = () => {
  const { countries, addCountry } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<Partial<Country>>({});

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const newCountry: Country = {
      ...form,
      country_id: `C${countries.length + 1}`,
    } as Country;
    try {
      await addCountry(newCountry);
      setIsModalOpen(false);
    } catch (err: any) {
      alert(err.message || "Failed to register territory.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Governance: Countries</h1>
          <p className="text-gray-500 text-sm font-medium">Define active international trade corridors</p>
        </div>
        <Button variant="primary" onClick={() => setIsModalOpen(true)}>Register Territory</Button>
      </div>

      <Card className="border-none shadow-md overflow-hidden">
        <Table headers={['ISO ID', 'Country Name', 'ISO Alpha-2', 'Shipment Status']}>
          {countries.map(c => (
            <tr key={c.country_id} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-4 font-mono text-xs font-bold text-slate-400 uppercase tracking-tighter">{c.country_id}</td>
              <td className="px-6 py-4 font-bold text-gray-800">{c.country_name}</td>
              <td className="px-6 py-4 text-sm text-blue-600 font-bold uppercase">{c.iso_code}</td>
              <td className="px-6 py-4"><Badge color="green">Active Corridor</Badge></td>
            </tr>
          ))}
        </Table>
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Register New Territory</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Country Name</label>
                <input 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#3B82F6] outline-none"
                  onChange={e => setForm({...form, country_name: e.target.value})}
                  required
                  placeholder="e.g. United Kingdom"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">ISO Code (Alpha-2)</label>
                <input 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#3B82F6] outline-none"
                  onChange={e => setForm({...form, iso_code: e.target.value})}
                  required
                  maxLength={2}
                  placeholder="e.g. GB"
                />
              </div>
              <div className="flex space-x-3 pt-6 border-t border-gray-100">
                <Button variant="outline" className="flex-1" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button variant="primary" className="flex-1" type="submit">Activate Corridor</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Countries;
