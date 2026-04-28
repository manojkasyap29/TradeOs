
import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Shipment, User, Product, Port, HSCode, TradeDocument, 
  CustomsDeclaration, Country, ShipmentHistory, ShipmentItem,
  ShipmentStatus, ClearanceStatus
} from '../types';
import { api } from '../services/apiClient';
import { useAuth } from './AuthContext';

// ── Backend → Frontend mappers ───────────────────────────────────────────────

function mapCountry(c: any): Country {
  return { country_id: String(c.countryId), country_name: c.countryName, iso_code: c.isoCode };
}
function mapPort(p: any): Port {
  return { port_id: String(p.portId), port_name: p.portName, transport_type: p.transportType, country_id: p.country ? String(p.country.countryId) : '' };
}
function mapUser(u: any): User {
  return {
    user_id: String(u.userId), username: u.username, role: u.role,
    phone_number: u.phoneNumber || '', address_street: u.addressStreet || '',
    address_city: u.addressCity || '', address_state: u.addressState || '',
    country_id: u.country ? String(u.country.countryId) : '',
    port_id: u.port ? String(u.port.portId) : '',
  };
}
function mapProduct(p: any): Product {
  return { product_id: String(p.productId), product_name: p.productName, category: p.category };
}
function mapHsCode(h: any): HSCode {
  return { hs_code: h.hsCode, description: h.description, duty_rate: Number(h.dutyRate) };
}
function mapShipment(s: any): Shipment {
  return {
    shipment_id: String(s.shipmentId), shipment_date: s.shipmentDate,
    status: s.status, transport_mode: s.transportMode,
    exporter_id: s.exporter ? String(s.exporter.userId) : '',
    importer_id: s.importer ? String(s.importer.userId) : '',
    origin_port_id: s.originPort ? String(s.originPort.portId) : '',
    destination_port_id: s.destinationPort ? String(s.destinationPort.portId) : '',
  };
}
function mapDocument(d: any): TradeDocument {
  return {
    document_id: String(d.documentId),
    document_name: d.documentName || '',
    document_type: d.documentType,
    cloudinary_url: d.cloudinaryUrl || '',
    shipment_id: String(d.shipment?.shipmentId || ''),
    uploaded_by: d.uploadedBy ? String(d.uploadedBy.userId) : '',
    upload_date: d.uploadDate || '',
  };
}
function mapDeclaration(d: any): CustomsDeclaration {
  return {
    declaration_id: String(d.declarationId),
    shipment_id: String(d.shipment?.shipmentId || ''),
    clearance_status: d.clearanceStatus || 'Pending',
  };
}
function mapHistory(h: any): ShipmentHistory {
  return {
    history_id: String(h.historyId),
    shipment_id: String(h.shipment?.shipmentId || ''),
    status: h.status,
    updated_at: h.updatedAt || '',
  };
}
function mapShipmentItem(i: any): ShipmentItem {
  return {
    shipment_item_id: `${i.id?.shipmentId}-${i.id?.productId}`,
    shipment_id: String(i.id?.shipmentId || ''),
    product_id: String(i.id?.productId || ''),
    hs_code: i.hsCode?.hsCode || '',
    quantity: i.quantity,
    declared_value: Number(i.declaredValue),
  };
}

// ── Context types ────────────────────────────────────────────────────────────

interface DataContextType {
  shipments: Shipment[]; users: User[]; products: Product[];
  ports: Port[]; hsCodes: HSCode[]; docs: TradeDocument[];
  declarations: CustomsDeclaration[]; countries: Country[];
  history: ShipmentHistory[]; shipmentItems: ShipmentItem[];
  loading: boolean;
  addShipment: (shipment: Omit<Shipment, 'shipment_id'>, cargoItems?: { product_id: string; hs_code: string; quantity: number; declared_value: number }[]) => Promise<void>;
  addShipmentItem: (item: { shipment_id: string; product_id: string; hs_code: string; quantity: number; declared_value: number }) => Promise<void>;
  addUser: (user: Omit<User, 'user_id'> & { password: string }) => Promise<void>;
  addProduct: (product: Omit<Product, 'product_id'>) => Promise<void>;
  addPort: (port: Omit<Port, 'port_id'>) => Promise<void>;
  addCountry: (country: Omit<Country, 'country_id'>) => Promise<void>;
  addHSCode: (hscode: HSCode) => Promise<void>;
  addDocument: (doc: Omit<TradeDocument, 'document_id'>) => Promise<void>;
  updateShipmentStatus: (id: string, status: ShipmentStatus) => Promise<void>;
  updateCustomsStatus: (shipmentId: string, status: ClearanceStatus) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  refreshAll: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  const [shipments, setShipments]         = useState<Shipment[]>([]);
  const [users, setUsers]                 = useState<User[]>([]);
  const [products, setProducts]           = useState<Product[]>([]);
  const [ports, setPorts]                 = useState<Port[]>([]);
  const [hsCodes, setHSCodes]             = useState<HSCode[]>([]);
  const [docs, setDocs]                   = useState<TradeDocument[]>([]);
  const [declarations, setDeclarations]   = useState<CustomsDeclaration[]>([]);
  const [countries, setCountries]         = useState<Country[]>([]);
  const [history, setHistory]             = useState<ShipmentHistory[]>([]);
  const [shipmentItems, setShipmentItems] = useState<ShipmentItem[]>([]);
  const [loading, setLoading]             = useState(false);

  const fetchAll = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [c, p, u, pr, hs, sh, docs, decl, hist, items] = await Promise.allSettled([
        api.get<any[]>('/countries'),
        api.get<any[]>('/ports'),
        api.get<any[]>('/users'),
        api.get<any[]>('/products'),
        api.get<any[]>('/hs-codes'),
        api.get<any[]>('/shipments'),
        api.get<any[]>('/documents'),
        api.get<any[]>('/customs-declarations'),
        api.get<any[]>('/shipment-history'),
        api.get<any[]>('/shipment-items'),
      ]);

      if (c.status === 'fulfilled')     setCountries(c.value.map(mapCountry));
      else console.error('[DataContext] /countries failed:', c.reason);

      if (p.status === 'fulfilled')     setPorts(p.value.map(mapPort));
      else console.error('[DataContext] /ports failed:', p.reason);

      if (u.status === 'fulfilled')     setUsers(u.value.map(mapUser));
      else console.error('[DataContext] /users failed:', u.reason);

      if (pr.status === 'fulfilled') {
        console.log('[DataContext] /products raw:', pr.value);
        setProducts(pr.value.map(mapProduct));
      } else console.error('[DataContext] /products FAILED:', pr.reason);

      if (hs.status === 'fulfilled') {
        console.log('[DataContext] /hs-codes raw:', hs.value);
        setHSCodes(hs.value.map(mapHsCode));
      } else console.error('[DataContext] /hs-codes FAILED:', hs.reason);

      if (sh.status === 'fulfilled')    setShipments(sh.value.map(mapShipment));
      else console.error('[DataContext] /shipments failed:', sh.reason);

      if (docs.status === 'fulfilled')  setDocs(docs.value.map(mapDocument));
      else console.error('[DataContext] /documents failed:', docs.reason);

      if (decl.status === 'fulfilled')  setDeclarations(decl.value.map(mapDeclaration));
      else console.error('[DataContext] /customs-declarations failed:', decl.reason);

      if (hist.status === 'fulfilled')  setHistory(hist.value.map(mapHistory));
      else console.error('[DataContext] /shipment-history failed:', hist.reason);

      if (items.status === 'fulfilled') setShipmentItems(items.value.map(mapShipmentItem));
      else console.error('[DataContext] /shipment-items failed:', items.reason);
    } catch {
      // Silently handle any unexpected errors to prevent blank page
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [user]);

  // ── Mutations ──────────────────────────────────────────────────────────────

  const addShipment = async (
    s: Omit<Shipment, 'shipment_id'>,
    cargoItems?: { product_id: string; hs_code: string; quantity: number; declared_value: number }[]
  ) => {
    const payload = {
      shipmentDate: s.shipment_date, status: s.status, transportMode: s.transport_mode,
      exporter: { userId: Number(s.exporter_id) }, importer: { userId: Number(s.importer_id) },
      originPort: { portId: Number(s.origin_port_id) },
      destinationPort: { portId: Number(s.destination_port_id) },
    };
    const created = await api.post<any>('/shipments', payload);
    const newShipment = mapShipment(created);
    setShipments(prev => [newShipment, ...prev]);

    // Populate shipment_items for each cargo line the Customer declared
    if (cargoItems && cargoItems.length > 0) {
      for (const item of cargoItems) {
        const itemPayload = {
          shipmentId: Number(newShipment.shipment_id),
          productId: Number(item.product_id),
          hsCode: item.hs_code,
          quantity: item.quantity,
          declaredValue: item.declared_value,
        };
        const createdItem = await api.post<any>('/shipment-items/create', itemPayload);
        setShipmentItems(prev => [...prev, mapShipmentItem(createdItem)]);
      }
    }
  };

  const addShipmentItem = async (item: { shipment_id: string; product_id: string; hs_code: string; quantity: number; declared_value: number }) => {
    const payload = {
      shipmentId: Number(item.shipment_id),
      productId: Number(item.product_id),
      hsCode: item.hs_code,
      quantity: item.quantity,
      declaredValue: item.declared_value,
    };
    const created = await api.post<any>('/shipment-items/create', payload);
    setShipmentItems(prev => [...prev, mapShipmentItem(created)]);
  };

  const addUser = async (u: Omit<User, 'user_id'> & { password: string }) => {
    const payload = {
      username: u.username, password: u.password, role: u.role,
      phoneNumber: u.phone_number, addressStreet: u.address_street,
      addressCity: u.address_city, addressState: u.address_state,
      country: u.country_id ? { countryId: Number(u.country_id) } : null,
      port: (u as any).port_id ? { portId: Number((u as any).port_id) } : null,
    };
    const created = await api.post<any>('/users', payload);
    setUsers(prev => [...prev, mapUser(created)]);
  };

  const addProduct = async (p: Omit<Product, 'product_id'>) => {
    const created = await api.post<any>('/products', { productName: p.product_name, category: p.category });
    setProducts(prev => [...prev, mapProduct(created)]);
  };

  const addPort = async (p: Omit<Port, 'port_id'>) => {
    const payload = { portName: p.port_name, transportType: p.transport_type, country: { countryId: Number(p.country_id) } };
    const created = await api.post<any>('/ports', payload);
    setPorts(prev => [...prev, mapPort(created)]);
  };

  const addCountry = async (c: Omit<Country, 'country_id'>) => {
    const created = await api.post<any>('/countries', { countryName: c.country_name, isoCode: c.iso_code });
    setCountries(prev => [...prev, mapCountry(created)]);
  };

  const addHSCode = async (h: HSCode) => {
    const created = await api.post<any>('/hs-codes', { hsCode: h.hs_code, description: h.description, dutyRate: h.duty_rate });
    setHSCodes(prev => [...prev, mapHsCode(created)]);
  };

  const addDocument = async (d: Omit<TradeDocument, 'document_id'>) => {
    const payload = {
      documentName: d.document_name,
      documentType: d.document_type, 
      cloudinaryUrl: d.cloudinary_url,
      uploadDate: d.upload_date,
      shipment: { shipmentId: Number(d.shipment_id) },
      uploadedBy: { userId: Number(d.uploaded_by) },
    };
    const created = await api.post<any>('/documents', payload);
    setDocs(prev => [...prev, mapDocument(created)]);
  };

  const updateShipmentStatus = async (id: string, status: ShipmentStatus) => {
    await api.patch(`/shipments/${id}/status`, { status });
    setShipments(prev => prev.map(s => s.shipment_id === id ? { ...s, status } : s));
  };

  const updateCustomsStatus = async (shipmentId: string, status: ClearanceStatus) => {
    // Find declaration for this shipment
    const decl = declarations.find(d => d.shipment_id === shipmentId);
    if (decl) {
      await api.patch(`/customs-declarations/${decl.declaration_id}/status`, { clearanceStatus: status });
    }
    setDeclarations(prev => prev.map(d => {
      if (d.shipment_id === shipmentId) {
        return {
          ...d,
          clearance_status: status,
        };
      }
      return d;
    }));
  };

  const deleteUser = async (id: string) => {
    await api.delete(`/users/${id}`);
    setUsers(prev => prev.filter(u => u.user_id !== id));
  };

  return (
    <DataContext.Provider value={{
      shipments, users, products, ports, hsCodes, docs, declarations,
      countries, history, shipmentItems, loading,
      addShipment, addShipmentItem, addUser, addProduct, addPort, addCountry, addHSCode,
      addDocument, updateShipmentStatus, updateCustomsStatus, deleteUser,
      refreshAll: fetchAll,
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};

