
import React, { useState } from 'react';
import { Card, Table, Badge, Button } from '../components/UI';
import { useData } from '../context/DataContext';
import { User, Role } from '../types';

const Users: React.FC = () => {
  const { users, countries, ports, addUser, deleteUser } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Fixed: 'Exporter' is not a valid Role. Changed to 'Customer'.
  const [form, setForm] = useState<Partial<User>>({ role: 'Customer' });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const newUser = {
      country_id: '',
      port_id: '',
      ...form,
      user_id: `U${Math.floor(Date.now() / 100000)}`,
    } as User;
    try {
      await addUser(newUser);
      setIsModalOpen(false);
    } catch (err: any) {
      alert(err.message || "Failed to create user.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Registered Entities</h1>
        <Button variant="primary" onClick={() => setIsModalOpen(true)}>Add New User</Button>
      </div>

      <Card className="border-none shadow-md overflow-hidden">
        <Table headers={['Username', 'Role', 'Country', 'Contact', 'Actions']}>
          {users.map(user => {
            const country = countries.find(c => c.country_id === user.country_id);
            return (
              <tr key={user.user_id}>
                <td className="px-6 py-4">
                  <div className="flex items-center group relative cursor-pointer">
                    <div className="h-8 w-8 rounded-full bg-[#FAD6C9] flex items-center justify-center text-[#1E3A8A] font-bold text-xs">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <span className="ml-3 font-semibold text-gray-800 border-b border-dashed border-transparent group-hover:border-gray-400">{user.username}</span>
                    
                    <div className="absolute left-full ml-2 top-0 w-64 p-4 bg-white shadow-2xl rounded-xl border border-gray-100 z-[90] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform group-hover:translate-x-2 text-sm">
                      <h4 className="font-bold text-gray-900 border-b pb-2 mb-2">Location & Details</h4>
                      <div className="space-y-1 text-gray-600">
                        <p><span className="font-semibold text-gray-400">Street:</span> {user.address_street || 'Not specified'}</p>
                        <p><span className="font-semibold text-gray-400">City:</span> {user.address_city || 'Not specified'}</p>
                        <p><span className="font-semibold text-gray-400">State:</span> {user.address_state || 'Not specified'}</p>
                        {(user.role === 'Customs Agent' || user.port_id) && (
                          <p><span className="font-semibold text-gray-400">Base Port:</span> {ports.find(p => p.port_id === user.port_id)?.port_name || 'None'}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  <Badge color={user.role === 'Admin' ? 'peach' : 'blue'}>{user.role}</Badge>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="mr-2">🌍</span>
                    {country?.country_name}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{user.phone_number}</td>
                <td className="px-6 py-4">
                  <button 
                    onClick={() => deleteUser(user.user_id)}
                    className="text-red-400 hover:text-red-600 transition-colors"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            );
          })}
        </Table>
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Provision New User</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Username</label>
                <input 
                  className="w-full px-4 py-2 rounded-lg border border-gray-200"
                  onChange={e => setForm({...form, username: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Role</label>
                <select 
                  className="w-full px-4 py-2 rounded-lg border border-gray-200"
                  onChange={e => setForm({...form, role: e.target.value as Role})}
                  required
                >
                  <option value="Customer">Customer</option>
                  <option value="Customs Agent">Customs Agent</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Password</label>
                <input 
                  type="password"
                  minLength={6}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200"
                  onChange={e => setForm({...form, password: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Phone Number</label>
                <input 
                  className="w-full px-4 py-2 rounded-lg border border-gray-200"
                  onChange={e => setForm({...form, phone_number: e.target.value})}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Street Address</label>
                  <input 
                    className="w-full px-4 py-2 rounded-lg border border-gray-200"
                    onChange={e => setForm({...form, address_street: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">City</label>
                  <input 
                    className="w-full px-4 py-2 rounded-lg border border-gray-200"
                    onChange={e => setForm({...form, address_city: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">State/Region</label>
                  <input 
                    className="w-full px-4 py-2 rounded-lg border border-gray-200"
                    onChange={e => setForm({...form, address_state: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Country</label>
                  <select 
                    className="w-full px-4 py-2 rounded-lg border border-gray-200"
                    onChange={e => setForm({...form, country_id: e.target.value})}
                    required
                  >
                    <option value="">Select Country</option>
                    {countries.map(c => (
                      <option key={c.country_id} value={c.country_id}>{c.country_name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Base Port (Optional if not Agent)</label>
                <select 
                  className="w-full px-4 py-2 rounded-lg border border-gray-200"
                  onChange={e => setForm({...form, port_id: e.target.value})}
                  required={form.role === 'Customs Agent'}
                >
                  <option value="">Select Base Port</option>
                  {ports.map(p => (
                    <option key={p.port_id} value={p.port_id}>{p.port_name}</option>
                  ))}
                </select>
              </div>
              <div className="flex space-x-3 pt-6 border-t border-gray-100">
                <Button variant="outline" className="flex-1" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button variant="primary" className="flex-1" type="submit">Create User</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
