
import React, { useState } from 'react';
import { Card, Table, Button, Badge } from '../components/UI';
import { useData } from '../context/DataContext';
import { Product } from '../types';

const Products: React.FC = () => {
  const { products, hsCodes, addProduct } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<Partial<Product>>({ category: 'Machinery' });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newProduct: Product = {
      ...form,
      product_id: `PROD-${Math.floor(Math.random() * 10000)}`,
    } as Product;
    addProduct(newProduct);
    setIsModalOpen(false);
    setForm({ category: 'Machinery' });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-[#1E3A8A] tracking-tight">Product Management</h1>
          <p className="text-sm text-gray-500 font-medium">Standardized catalog of tradeable assets</p>
        </div>
        <Button variant="primary" className="rounded-2xl" onClick={() => setIsModalOpen(true)}>Register Product</Button>
      </div>

      <Card className="border-none shadow-md overflow-hidden rounded-3xl">
        <Table headers={['Product ID', 'Name', 'Category', 'Mapped HS Code', 'Actions']}>
          {products.map(product => {
            // Find HS Code by some logic (here index based or default)
            const hsCode = hsCodes.find(h => h.description.toLowerCase().includes(product.category.toLowerCase())) || hsCodes[0];
            return (
              <tr key={product.product_id} className="hover:bg-blue-50/20 transition-all border-b border-gray-50 last:border-0">
                <td className="px-6 py-4 text-xs font-mono font-bold text-gray-400 uppercase">{product.product_id}</td>
                <td className="px-6 py-4 font-bold text-gray-800">{product.product_name}</td>
                <td className="px-6 py-4">
                  <Badge color="gray">{product.category}</Badge>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-black">
                    {hsCode?.hs_code}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button className="text-gray-300 hover:text-blue-600 transition-colors">✏️</button>
                </td>
              </tr>
            );
          })}
        </Table>
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E3A8A]/40 backdrop-blur-md p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md p-10 shadow-2xl border border-white/20 animate-scaleUp">
            <h2 className="text-2xl font-black text-[#1E3A8A] tracking-tight mb-2">Register Product</h2>
            <p className="text-sm text-gray-400 font-medium mb-8">Add new inventory item to global trade catalog</p>
            <form onSubmit={handleAdd} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Official Name</label>
                <input 
                  className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                  onChange={e => setForm({...form, product_name: e.target.value})}
                  required
                  placeholder="e.g. Lithium-Ion Cells"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Category Group</label>
                <select 
                  className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                  onChange={e => setForm({...form, category: e.target.value})}
                  required
                >
                  <option value="Machinery">Machinery</option>
                  <option value="Textiles">Textiles</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Chemicals">Chemicals</option>
                </select>
              </div>
              <div className="flex space-x-3 pt-6 border-t border-gray-100">
                <Button variant="outline" className="flex-1 h-14 rounded-2xl font-black uppercase text-xs" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button variant="primary" className="flex-1 h-14 rounded-2xl font-black uppercase text-xs shadow-xl shadow-blue-900/10" type="submit">Submit Product</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
