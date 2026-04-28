
import React, { useState } from 'react';
import { Card, Table, Badge, Button } from '../components/UI';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { TradeDocument } from '../types';

const Documents: React.FC = () => {
  const { docs, shipments, addDocument } = useData();
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<Partial<TradeDocument>>({ document_type: 'Invoice' });

  // Filter documents based on role
  const userDocs = docs.filter(doc => {
    if (user?.role === 'Admin' || user?.role === 'Customs Agent') return true;
    return doc.uploaded_by === user?.user_id;
  });

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.document_name || !form.shipment_id) return;

    const newDoc: TradeDocument = {
      ...form,
      document_id: `DOC-${Math.floor(Math.random() * 10000)}`,
      upload_date: new Date().toISOString().split('T')[0],
      uploaded_by: user?.user_id || 'U2',
      cloudinary_url: '#'
    } as TradeDocument;
    
    addDocument(newDoc);
    setIsModalOpen(false);
    setForm({ document_type: 'Invoice' });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-[#1E3A8A] tracking-tight">Trade Document Vault</h1>
          <p className="text-sm text-gray-500 font-medium">Compliance and logistics documentation archive</p>
        </div>
        <Button 
          variant="primary" 
          className="rounded-2xl shadow-xl shadow-blue-900/10 h-12 px-6"
          onClick={() => setIsModalOpen(true)}
        >
          <span className="mr-2">📤</span> Upload Document
        </Button>
      </div>

      <Card className="border-none shadow-sm overflow-hidden rounded-3xl">
        <Table headers={['Document Name', 'Category', 'Manifest ID', 'Upload Date', 'Action']}>
          {userDocs.map((doc) => (
            <tr key={doc.document_id} className="hover:bg-blue-50/30 transition-all border-b border-gray-50 last:border-0">
              <td className="px-6 py-5">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gray-100 rounded-lg text-lg">📄</div>
                  <span className="text-sm font-bold text-gray-900">{doc.document_name}</span>
                </div>
              </td>
              <td className="px-6 py-5">
                <Badge color="peach">{doc.document_type}</Badge>
              </td>
              <td className="px-6 py-5">
                <span className="text-xs font-mono font-bold text-blue-600">{doc.shipment_id}</span>
              </td>
              <td className="px-6 py-5 text-xs text-gray-500 font-medium">
                {doc.upload_date}
              </td>
              <td className="px-6 py-5 text-right">
                <button 
                  onClick={() => doc.cloudinary_url && doc.cloudinary_url !== '#' ? window.open(doc.cloudinary_url, '_blank') : alert(`[Mock Action] Downloading "${doc.document_name}" from Secure Vault...`)}
                  title="View / Download Document"
                  className="p-2 hover:bg-white rounded-xl text-blue-600 transition-all shadow-sm border border-transparent hover:border-gray-100"
                >
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                </button>
              </td>
            </tr>
          ))}
          {userDocs.length === 0 && (
            <tr>
              <td colSpan={5} className="px-6 py-12 text-center text-gray-400 font-bold uppercase tracking-widest">
                No archived documents found
              </td>
            </tr>
          )}
        </Table>
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E3A8A]/40 backdrop-blur-md p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md p-10 shadow-2xl border border-white/20 animate-scaleUp">
            <h2 className="text-2xl font-black text-[#1E3A8A] tracking-tight mb-2">Upload Trade Files</h2>
            <p className="text-sm text-gray-400 font-medium mb-8">Securely archive compliance certificates</p>
            <form onSubmit={handleUpload} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Manifest Association</label>
                <select 
                  className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                  onChange={e => setForm({...form, shipment_id: e.target.value})}
                  required
                >
                  <option value="">Select Shipment</option>
                  {shipments.map(s => <option key={s.shipment_id} value={s.shipment_id}>{s.shipment_id}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Document Label</label>
                <input 
                  className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                  onChange={e => setForm({...form, document_name: e.target.value})}
                  required
                  placeholder="e.g. Health Certificate.pdf"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Document Classification</label>
                <select 
                  className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-[#3B82F6] outline-none font-bold text-gray-700"
                  onChange={e => setForm({...form, document_type: e.target.value})}
                  required
                >
                  <option value="Invoice">Commercial Invoice</option>
                  <option value="Transport">Bill of Lading</option>
                  <option value="Customs">Customs Declaration</option>
                  <option value="Certificate">Certificate of Origin</option>
                </select>
              </div>
              <div className="flex space-x-3 pt-6 border-t border-gray-100">
                <Button variant="outline" className="flex-1 h-14 rounded-2xl font-black uppercase text-xs" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button variant="primary" className="flex-1 h-14 rounded-2xl font-black uppercase text-xs shadow-xl shadow-blue-900/10" type="submit">Commit to Vault</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;
