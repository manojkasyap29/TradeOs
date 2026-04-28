
export type Role = 'Admin' | 'Customer' | 'Customs Agent';

export interface User {
  user_id: string;
  username: string;
  role: Role;
  phone_number: string;
  address_street: string;
  address_city: string;
  address_state: string;
  country_id: string;
  port_id: string;
}

export interface Country {
  country_id: string;
  country_name: string;
  iso_code: string;
}

export interface Port {
  port_id: string;
  port_name: string;
  transport_type: 'Sea';
  country_id: string;
}

export interface Product {
  product_id: string;
  product_name: string;
  category: string;
}

export interface HSCode {
  hs_code: string;
  description: string;
  duty_rate: number;
}

export type ShipmentStatus = 'Created' | 'In Transit' | 'Delivered' | 'On Hold' | 'Cancelled';

export interface Shipment {
  shipment_id: string;
  shipment_date: string;
  status: ShipmentStatus;
  transport_mode: 'Sea';
  exporter_id: string;
  importer_id: string;
  origin_port_id: string;
  destination_port_id: string;
}

export interface ShipmentItem {
  shipment_item_id: string;
  shipment_id: string;
  product_id: string;
  hs_code: string;
  quantity: number;
  declared_value: number;
}

export type ClearanceStatus = 'Pending' | 'Approved' | 'Rejected' | 'Requires Revision';

export interface CustomsDeclaration {
  declaration_id: string;
  shipment_id: string;
  clearance_status: ClearanceStatus;
}

export interface ShipmentHistory {
  history_id: string;
  shipment_id: string;
  status: ShipmentStatus;
  updated_at: string;
}

export interface TradeDocument {
  document_id: string;
  document_name: string;
  document_type: string;
  cloudinary_url: string;
  upload_date: string;
  shipment_id: string;
  uploaded_by: string;
}
