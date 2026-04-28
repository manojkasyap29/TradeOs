-- ============================================================
-- CROSS-BORDER TRADE MANAGEMENT SYSTEM
-- Full Schema DDL with Constraints
-- Database: globaltradeos_db
-- ============================================================

CREATE DATABASE IF NOT EXISTS globaltradeos_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE globaltradeos_db;

-- ============================================================
-- TABLE 1: COUNTRIES
-- ============================================================
CREATE TABLE IF NOT EXISTS countries (
    country_id   INT           NOT NULL AUTO_INCREMENT,
    country_name VARCHAR(100)  NOT NULL,
    iso_code     CHAR(2)       NOT NULL,

    CONSTRAINT pk_countries    PRIMARY KEY (country_id),
    CONSTRAINT uq_country_name UNIQUE      (country_name),
    CONSTRAINT uq_iso_code     UNIQUE      (iso_code),
    CONSTRAINT chk_iso_length  CHECK       (CHAR_LENGTH(iso_code) = 2)
);

-- ============================================================
-- TABLE 2: PORTS
-- ============================================================
CREATE TABLE IF NOT EXISTS ports (
    port_id        INT         NOT NULL AUTO_INCREMENT,
    port_name      VARCHAR(100) NOT NULL,
    transport_type VARCHAR(20)  NOT NULL,
    country_id     INT          NOT NULL,

    CONSTRAINT pk_ports              PRIMARY KEY (port_id),
    CONSTRAINT chk_transport_type    CHECK (transport_type IN ('Sea','Air','Land','Rail')),
    CONSTRAINT fk_port_country       FOREIGN KEY (country_id)
                                     REFERENCES countries(country_id)
                                     ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ============================================================
-- TABLE 3: USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    user_id        INT          NOT NULL AUTO_INCREMENT,
    username       VARCHAR(50)  NOT NULL,
    password       VARCHAR(255) NOT NULL,
    role           VARCHAR(20)  NOT NULL,
    phone_number   VARCHAR(20)  NULL,
    address_street VARCHAR(200) NULL,
    address_city   VARCHAR(100) NULL,
    address_state  VARCHAR(100) NULL,
    country_id     INT          NULL,
    port_id        INT          NULL,

    CONSTRAINT pk_users        PRIMARY KEY (user_id),
    CONSTRAINT uq_username     UNIQUE      (username),
    CONSTRAINT chk_role        CHECK       (role IN ('Admin','Customer','Customs Agent')),
    CONSTRAINT chk_phone_fmt   CHECK       (phone_number IS NULL
                                            OR phone_number REGEXP '^[+]?[0-9 \\-()]{7,20}$'),
    CONSTRAINT fk_user_country FOREIGN KEY (country_id)
                               REFERENCES countries(country_id)
                               ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_user_port    FOREIGN KEY (port_id)
                               REFERENCES ports(port_id)
                               ON DELETE SET NULL ON UPDATE CASCADE
);

-- ============================================================
-- TABLE 4: PRODUCTS
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
    product_id   INT          NOT NULL AUTO_INCREMENT,
    product_name VARCHAR(200) NOT NULL,
    category     VARCHAR(100) NOT NULL,

    CONSTRAINT pk_products PRIMARY KEY (product_id)
);

-- ============================================================
-- TABLE 5: HS_CODES
-- ============================================================
CREATE TABLE IF NOT EXISTS hs_codes (
    hs_code     VARCHAR(20)    NOT NULL,
    description TEXT           NOT NULL,
    duty_rate   DECIMAL(5,2)   NOT NULL,

    CONSTRAINT pk_hs_codes        PRIMARY KEY (hs_code),
    CONSTRAINT chk_duty_rate_min  CHECK (duty_rate >= 0.00),
    CONSTRAINT chk_duty_rate_max  CHECK (duty_rate <= 100.00)
);

-- ============================================================
-- TABLE 6: SHIPMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS shipments (
    shipment_id         INT          NOT NULL AUTO_INCREMENT,
    shipment_date       DATE         NOT NULL,
    status              VARCHAR(20)  NOT NULL DEFAULT 'Created',
    transport_mode      VARCHAR(20)  NOT NULL,
    exporter_id         INT          NOT NULL,
    importer_id         INT          NOT NULL,
    origin_port_id      INT          NOT NULL,
    destination_port_id INT          NOT NULL,

    CONSTRAINT pk_shipments            PRIMARY KEY (shipment_id),
    CONSTRAINT chk_shipment_status     CHECK (status IN
                                        ('Created','In Transit','At Customs',
                                         'Delivered','Cancelled')),
    CONSTRAINT chk_transport_mode      CHECK (transport_mode IN
                                        ('Sea','Air','Land','Rail')),
    CONSTRAINT chk_different_ports     CHECK (origin_port_id <> destination_port_id),
    CONSTRAINT chk_different_users     CHECK (exporter_id <> importer_id),
    CONSTRAINT fk_shipment_exporter    FOREIGN KEY (exporter_id)
                                       REFERENCES users(user_id)
                                       ON DELETE RESTRICT,
    CONSTRAINT fk_shipment_importer    FOREIGN KEY (importer_id)
                                       REFERENCES users(user_id)
                                       ON DELETE RESTRICT,
    CONSTRAINT fk_shipment_origin      FOREIGN KEY (origin_port_id)
                                       REFERENCES ports(port_id)
                                       ON DELETE RESTRICT,
    CONSTRAINT fk_shipment_dest        FOREIGN KEY (destination_port_id)
                                       REFERENCES ports(port_id)
                                       ON DELETE RESTRICT
);

-- ============================================================
-- TABLE 7: SHIPMENT_ITEMS
-- ============================================================
CREATE TABLE IF NOT EXISTS shipment_items (
    shipment_id    INT           NOT NULL,
    product_id     INT           NOT NULL,
    hs_code        VARCHAR(20)   NOT NULL,
    quantity       INT           NOT NULL,
    declared_value DECIMAL(15,2) NOT NULL,
    estimated_duty DECIMAL(15,2) NULL DEFAULT 0.00,

    CONSTRAINT pk_shipment_items    PRIMARY KEY (shipment_id, product_id),
    CONSTRAINT chk_quantity_pos     CHECK (quantity > 0),
    CONSTRAINT chk_declared_pos     CHECK (declared_value > 0),
    CONSTRAINT fk_item_shipment     FOREIGN KEY (shipment_id)
                                    REFERENCES shipments(shipment_id)
                                    ON DELETE CASCADE,
    CONSTRAINT fk_item_product      FOREIGN KEY (product_id)
                                    REFERENCES products(product_id)
                                    ON DELETE RESTRICT,
    CONSTRAINT fk_item_hscode       FOREIGN KEY (hs_code)
                                    REFERENCES hs_codes(hs_code)
                                    ON DELETE RESTRICT
);

-- ============================================================
-- TABLE 8: CUSTOMS_DECLARATION
-- ============================================================
CREATE TABLE IF NOT EXISTS customs_declaration (
    declaration_id   INT         NOT NULL AUTO_INCREMENT,
    shipment_id      INT         NOT NULL,
    clearance_status VARCHAR(20) NOT NULL DEFAULT 'Pending',

    CONSTRAINT pk_customs_declaration   PRIMARY KEY (declaration_id),
    CONSTRAINT uq_declaration_shipment  UNIQUE      (shipment_id),
    CONSTRAINT chk_clearance_status     CHECK (clearance_status IN
                                         ('Pending','Approved','Rejected')),
    CONSTRAINT fk_declaration_shipment  FOREIGN KEY (shipment_id)
                                        REFERENCES shipments(shipment_id)
                                        ON DELETE CASCADE
);

-- ============================================================
-- TABLE 9: SHIPMENT_HISTORY
-- ============================================================
CREATE TABLE IF NOT EXISTS shipment_history (
    history_id  INT          NOT NULL AUTO_INCREMENT,
    shipment_id INT          NOT NULL,
    status      VARCHAR(20)  NOT NULL,
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_shipment_history   PRIMARY KEY (history_id),
    CONSTRAINT chk_history_status    CHECK (status IN
                                      ('Created','In Transit','At Customs',
                                       'Delivered','Cancelled')),
    CONSTRAINT fk_history_shipment   FOREIGN KEY (shipment_id)
                                     REFERENCES shipments(shipment_id)
                                     ON DELETE CASCADE
);

-- ============================================================
-- TABLE 10: DOCUMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS documents (
    document_id   INT          NOT NULL AUTO_INCREMENT,
    document_name VARCHAR(200) NOT NULL,
    document_type VARCHAR(50)  NOT NULL,
    cloudinary_url VARCHAR(500) NULL,
    upload_date   DATE         NOT NULL,
    shipment_id   INT          NOT NULL,
    uploaded_by   INT          NOT NULL,

    CONSTRAINT pk_documents       PRIMARY KEY (document_id),
    CONSTRAINT chk_document_type  CHECK (document_type IN ('Invoice','Transport','Customs')),
    CONSTRAINT fk_doc_shipment    FOREIGN KEY (shipment_id)
                                  REFERENCES shipments(shipment_id)
                                  ON DELETE CASCADE,
    CONSTRAINT fk_doc_uploader    FOREIGN KEY (uploaded_by)
                                  REFERENCES users(user_id)
                                  ON DELETE RESTRICT
);


-- ============================================================
-- INDEXES for performance
-- ============================================================
CREATE INDEX idx_shipments_status        ON shipments(status);
CREATE INDEX idx_shipments_date          ON shipments(shipment_date);
CREATE INDEX idx_shipments_exporter      ON shipments(exporter_id);
CREATE INDEX idx_shipments_importer      ON shipments(importer_id);
CREATE INDEX idx_shipment_items_hscode   ON shipment_items(hs_code);
CREATE INDEX idx_documents_shipment      ON documents(shipment_id);
CREATE INDEX idx_history_shipment        ON shipment_history(shipment_id);
CREATE INDEX idx_users_role              ON users(role);
CREATE INDEX idx_ports_country           ON ports(country_id);


-- ============================================================
-- SAMPLE DATA
-- ============================================================
INSERT INTO countries (country_name, iso_code) VALUES
('United States',   'US'),
('China',           'CN'),
('Germany',         'DE'),
('India',           'IN'),
('United Kingdom',  'GB'),
('Japan',           'JP'),
('Brazil',          'BR'),
('Australia',       'AU');

INSERT INTO ports (port_name, transport_type, country_id) VALUES
('Port of Los Angeles',  'Sea',  1),
('JFK International',    'Air',  1),
('Port of Shanghai',     'Sea',  2),
('Beijing Capital Airport','Air',2),
('Port of Hamburg',      'Sea',  3),
('Frankfurt Airport',    'Air',  3),
('Jawaharlal Nehru Port','Sea',  4),
('Indira Gandhi Airport','Air',  4),
('Port of Felixstowe',   'Sea',  5),
('Heathrow Airport',     'Air',  5);

-- Passwords use Spring Security {noop} prefix for plain-text storage (dev/demo only)
-- Credentials: admin_john/admin123 | exporter_cn/pass123 | agent_de/agent123 | etc.
INSERT INTO users (username, password, role, phone_number, address_city, address_state, country_id, port_id) VALUES
('admin_john',   '{noop}admin123',  'Admin',         '+1-555-0100', 'Los Angeles','CA', 1, 1),
('exporter_cn',  '{noop}pass123',   'Customer',       '+86-21-5000', 'Shanghai',   NULL, 2, 3),
('importer_us',  '{noop}pass123',   'Customer',       '+1-310-5555', 'Long Beach', 'CA', 1, 1),
('agent_de',     '{noop}agent123',  'Customs Agent',  '+49-40-1234', 'Hamburg',    NULL, 3, 5),
('exporter_in',  '{noop}pass123',   'Customer',       '+91-22-9999', 'Mumbai',     'MH', 4, 7),
('importer_gb',  '{noop}pass123',   'Customer',       '+44-20-7777', 'London',     NULL, 5, 9),
('agent_us',     '{noop}agent123',  'Customs Agent',  '+1-213-3333', 'Los Angeles','CA', 1, 1),
('exporter_de',  '{noop}pass123',   'Customer',       '+49-69-8888', 'Frankfurt',  NULL, 3, 5);

INSERT INTO products (product_name, category) VALUES
('Industrial Hydraulic Pump',   'Machinery'),
('Smartphone Circuit Board',    'Electronics'),
('Organic Cotton Fabric',       'Textiles'),
('Pharmaceutical Compound X',   'Pharmaceuticals'),
('Automotive Brake Assembly',   'Automotive Parts'),
('Solar Panel Module 400W',     'Renewable Energy'),
('Stainless Steel Coils',       'Metals'),
('Agricultural Seed Bundle',    'Agriculture');

INSERT INTO hs_codes (hs_code, description, duty_rate) VALUES
('8413.50', 'Hydraulic fluid power pumps',                     5.00),
('8517.12', 'Telephones for cellular networks',                 0.00),
('5208.21', 'Woven fabrics of cotton, bleached, plain weave',   8.50),
('2941.10', 'Penicillins and their derivatives',                0.00),
('8708.30', 'Brakes and servo-brakes for vehicles',            2.50),
('8541.40', 'Photosensitive semiconductor devices',             0.00),
('7219.11', 'Flat-rolled stainless steel, width >= 600mm',     3.00),
('1209.91', 'Seeds of herbaceous plants for ornamental use',    1.50);

INSERT INTO shipments
    (shipment_date, status, transport_mode, exporter_id, importer_id,
     origin_port_id, destination_port_id)
VALUES
('2025-01-10', 'Delivered',   'Sea', 2, 3, 3, 1),
('2025-02-15', 'In Transit',  'Air', 5, 6, 7, 9),
('2025-03-01', 'At Customs',  'Sea', 2, 3, 3, 5),
('2025-03-20', 'Created',     'Air', 8, 6, 6, 10),
('2025-04-05', 'Delivered',   'Sea', 5, 3, 7, 1),
('2025-04-18', 'Cancelled',   'Land',8, 3, 5, 1),
('2025-05-02', 'In Transit',  'Sea', 2, 6, 3, 9),
('2025-05-15', 'At Customs',  'Air', 5, 3, 8, 2);

INSERT INTO shipment_items (shipment_id, product_id, hs_code, quantity, declared_value, estimated_duty) VALUES
(1, 1, '8413.50', 10,  25000.00, 1250.00),
(1, 2, '8517.12', 200, 60000.00,    0.00),
(2, 3, '5208.21', 500, 15000.00, 1275.00),
(3, 4, '2941.10', 100, 80000.00,    0.00),
(3, 5, '8708.30',  50, 12000.00,  300.00),
(4, 6, '8541.40',  30, 45000.00,    0.00),
(5, 7, '7219.11', 200, 35000.00, 1050.00),
(6, 1, '8413.50',   5, 12500.00,  625.00),
(7, 2, '8517.12', 100, 30000.00,    0.00),
(8, 8, '1209.91', 300,  4500.00,   67.50);

INSERT INTO customs_declaration (shipment_id, clearance_status) VALUES
(1, 'Approved'),
(2, 'Pending'),
(3, 'Pending'),
(5, 'Approved'),
(7, 'Pending'),
(8, 'Rejected');

INSERT INTO shipment_history (shipment_id, status, updated_at) VALUES
(1, 'Created',     '2025-01-10 09:00:00'),
(1, 'In Transit',  '2025-01-12 14:00:00'),
(1, 'At Customs',  '2025-01-28 10:00:00'),
(1, 'Delivered',   '2025-02-02 16:00:00'),
(2, 'Created',     '2025-02-15 08:30:00'),
(2, 'In Transit',  '2025-02-16 12:00:00'),
(3, 'Created',     '2025-03-01 09:00:00'),
(3, 'In Transit',  '2025-03-10 11:00:00'),
(3, 'At Customs',  '2025-03-18 15:00:00'),
(5, 'Created',     '2025-04-05 08:00:00'),
(5, 'In Transit',  '2025-04-08 10:00:00'),
(5, 'At Customs',  '2025-04-20 08:00:00'),
(5, 'Delivered',   '2025-04-25 14:00:00');

INSERT INTO documents (document_name, document_type, cloudinary_url, upload_date, shipment_id, uploaded_by) VALUES
('invoice_sh001.pdf',          'Invoice',   'https://res.cloudinary.com/gto/invoice_sh001.pdf',   '2025-01-10', 1, 2),
('bl_sh001.pdf',               'Transport', 'https://res.cloudinary.com/gto/bl_sh001.pdf',        '2025-01-10', 1, 7),
('customs_form_sh001.pdf',     'Customs',   'https://res.cloudinary.com/gto/customs_sh001.pdf',   '2025-01-28', 1, 4),
('invoice_sh002.pdf',          'Invoice',   'https://res.cloudinary.com/gto/invoice_sh002.pdf',   '2025-02-15', 2, 5),
('airwaybill_sh002.pdf',       'Transport', 'https://res.cloudinary.com/gto/awb_sh002.pdf',       '2025-02-15', 2, 7),
('invoice_sh003.pdf',          'Invoice',   'https://res.cloudinary.com/gto/invoice_sh003.pdf',   '2025-03-01', 3, 2),
('customs_form_sh008.pdf',     'Customs',   'https://res.cloudinary.com/gto/customs_sh008.pdf',   '2025-05-16', 8, 4);
