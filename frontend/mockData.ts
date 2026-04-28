
import { 
  Country, User, Port, Product, HSCode, Shipment, 
  ShipmentItem, CustomsDeclaration, ShipmentHistory, TradeDocument 
} from './types';

export const countries: Country[] = [
  { country_id: 'C1', country_name: 'United States', iso_code: 'US' },
  { country_id: 'C2', country_name: 'China', iso_code: 'CN' },
  { country_id: 'C3', country_name: 'Germany', iso_code: 'DE' },
  { country_id: 'C4', country_name: 'Brazil', iso_code: 'BR' },
];

export const users: User[] = [
  { user_id: 'U1', username: 'admin', role: 'Admin', phone_number: '+1234567890', address_street: '123 Admin Way', address_city: 'Tech Hub', address_state: 'CA', country_id: '1', port_id: '' },
  { user_id: 'C1', username: 'john_doe', role: 'Customer', phone_number: '+1987654321', address_street: '456 Customer Ave', address_city: 'Market CIty', address_state: 'NY', country_id: '2', port_id: '' },
  { user_id: 'A1', username: 'agent_smith', role: 'Customs Agent', phone_number: '+1122334455', address_street: 'Border Check 1', address_city: 'Port Town', address_state: 'TX', country_id: '1', port_id: 'P1' },
  { user_id: 'C2', username: 'global_imports', role: 'Customer', phone_number: '+1555666777', address_street: '789 Business Blvd', address_city: 'Commerce', address_state: 'BC', country_id: '3', port_id: '' },
];

export const ports: Port[] = [
  { port_id: 'P1', port_name: 'Port of Long Beach', transport_type: 'Sea', country_id: 'C1' },
  { port_id: 'P2', port_name: 'Shanghai Port', transport_type: 'Sea', country_id: 'C2' },
  { port_id: 'P3', port_name: 'Port of Hamburg', transport_type: 'Sea', country_id: 'C3' },
];

export const products: Product[] = [
  { product_id: 'PROD1', product_name: 'Industrial Valve', category: 'Machinery' },
  { product_id: 'PROD2', product_name: 'Luxury Handbags', category: 'Textiles' },
  { product_id: 'PROD3', product_name: 'Solar Panels', category: 'Electronics' },
];

export const hsCodes: HSCode[] = [
  { hs_code: '8481.80', description: 'Taps, cocks, valves and similar appliances', duty_rate: 0.05 },
  { hs_code: '4202.21', description: 'Handbags with outer surface of leather', duty_rate: 0.12 },
  { hs_code: '8541.40', description: 'Photosensitive semiconductor devices', duty_rate: 0.02 },
];

export const shipments: Shipment[] = [
  { shipment_id: 'S1001', shipment_date: '2023-10-25', status: 'In Transit', transport_mode: 'Sea', exporter_id: 'U2', importer_id: 'U4', origin_port_id: 'P2', destination_port_id: 'P3' },
  { shipment_id: 'S1002', shipment_date: '2023-11-01', status: 'On Hold', transport_mode: 'Sea', exporter_id: 'U2', importer_id: 'U4', origin_port_id: 'P3', destination_port_id: 'P2' },
  { shipment_id: 'S1003', shipment_date: '2023-09-15', status: 'Delivered', transport_mode: 'Sea', exporter_id: 'U2', importer_id: 'U4', origin_port_id: 'P2', destination_port_id: 'P1' },
];

export const shipmentItems: ShipmentItem[] = [
  { shipment_item_id: 'SI1', shipment_id: 'S1001', product_id: 'PROD1', hs_code: '8481.80', quantity: 500, declared_value: 25000 },
  { shipment_item_id: 'SI2', shipment_id: 'S1001', product_id: 'PROD3', hs_code: '8541.40', quantity: 100, declared_value: 15000 },
  { shipment_item_id: 'SI3', shipment_id: 'S1002', product_id: 'PROD2', hs_code: '4202.21', quantity: 50, declared_value: 12000 },
];

export const customsDeclarations: CustomsDeclaration[] = [
  { 
    declaration_id: 'DEC1', 
    shipment_id: 'S1001', 
    clearance_status: 'Approved'
  },
  { 
    declaration_id: 'DEC2', 
    shipment_id: 'S1002', 
    clearance_status: 'Rejected',
  },
  { 
    declaration_id: 'DEC3', 
    shipment_id: 'S1003', 
    clearance_status: 'Approved'
  },
];

export const shipmentHistory: ShipmentHistory[] = [
  { history_id: 'H1', shipment_id: 'S1001', status: 'Created', updated_at: '2023-10-25 09:00' },
  { history_id: 'H2', shipment_id: 'S1001', status: 'In Transit', updated_at: '2023-10-27 14:30' },
  { history_id: 'H3', shipment_id: 'S1002', status: 'Created', updated_at: '2023-11-01 10:00' },
  { history_id: 'H4', shipment_id: 'S1003', status: 'Created', updated_at: '2023-09-15 08:00' },
  { history_id: 'H5', shipment_id: 'S1003', status: 'Delivered', updated_at: '2023-09-20 16:00' },
];

export const tradeDocuments: TradeDocument[] = [
  { document_id: 'D1', document_name: 'Bill of Lading.pdf', document_type: 'Transport', cloudinary_url: 'https://res.cloudinary.com/demo/image/upload/sample.pdf', upload_date: '2023-10-26', shipment_id: 'S1001', uploaded_by: 'U2' },
  { document_id: 'D2', document_name: 'Commercial Invoice.pdf', document_type: 'Invoice', cloudinary_url: 'https://res.cloudinary.com/demo/image/upload/sample.pdf', upload_date: '2023-10-26', shipment_id: 'S1001', uploaded_by: 'U2' },
];
