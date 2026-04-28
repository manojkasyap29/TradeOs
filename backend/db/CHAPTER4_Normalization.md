# CHAPTER 4 – ANALYZING PITFALLS, IDENTIFYING DEPENDENCIES, AND APPLYING NORMALIZATIONS

**Database:** Cross-Border Trade Management System  
**Starting Point:** One large denormalized flat table (`TRADE_FLAT`) that stores all trade information in a single relation.

---

## Starting Relation: TRADE_FLAT (Unnormalized)

### Table Definition

| Column | Sample Value |
|---|---|
| shipment_id | 1 |
| shipment_date | 2025-01-10 |
| shipment_status | Delivered |
| transport_mode | Sea |
| exporter_id | 2 |
| exporter_name | exporter_cn |
| exporter_phone | +86-21-5000 |
| exporter_city | Shanghai |
| exporter_country_id | 2 |
| exporter_country_name | China |
| exporter_iso | CN |
| importer_id | 3 |
| importer_name | importer_us |
| importer_phone | +1-310-5555 |
| importer_city | Long Beach |
| importer_country_id | 1 |
| importer_country_name | United States |
| importer_iso | US |
| origin_port_id | 3 |
| origin_port_name | Port of Shanghai |
| origin_port_type | Sea |
| origin_country_id | 2 |
| origin_country_name | China |
| dest_port_id | 1 |
| dest_port_name | Port of Los Angeles |
| dest_port_type | Sea |
| dest_country_id | 1 |
| dest_country_name | United States |
| product_id_1 | 1 |
| product_name_1 | Industrial Hydraulic Pump |
| category_1 | Machinery |
| hs_code_1 | 8413.50 |
| hs_desc_1 | Hydraulic fluid power pumps |
| duty_rate_1 | 5.00 |
| quantity_1 | 10 |
| declared_value_1 | 25000.00 |
| estimated_duty_1 | 1250.00 |
| product_id_2 | 2 |
| product_name_2 | Smartphone Circuit Board |
| category_2 | Electronics |
| hs_code_2 | 8517.12 |
| hs_desc_2 | Telephones for cellular networks |
| duty_rate_2 | 0.00 |
| quantity_2 | 200 |
| declared_value_2 | 60000.00 |
| estimated_duty_2 | 0.00 |
| declaration_id | 1 |
| clearance_status | Approved |
| document_name_1 | invoice_sh001.pdf |
| document_type_1 | Invoice |
| cloudinary_url_1 | https://res.cloudinary.com/… |
| upload_date_1 | 2025-01-10 |
| document_name_2 | bl_sh001.pdf |
| document_type_2 | Transport |
| cloudinary_url_2 | https://res.cloudinary.com/… |
| upload_date_2 | 2025-01-10 |

**Notation:**  
`TRADE_FLAT(shipment_id, shipment_date, shipment_status, transport_mode, exporter_id, exporter_name, exporter_phone, exporter_city, exporter_country_id, exporter_country_name, exporter_iso, importer_id, importer_name, importer_phone, importer_city, importer_country_id, importer_country_name, importer_iso, origin_port_id, origin_port_name, origin_port_type, origin_country_id, origin_country_name, dest_port_id, dest_port_name, dest_port_type, dest_country_id, dest_country_name, product_id_1, product_name_1, category_1, hs_code_1, hs_desc_1, duty_rate_1, quantity_1, declared_value_1, estimated_duty_1, product_id_2, product_name_2, category_2, hs_code_2, hs_desc_2, duty_rate_2, quantity_2, declared_value_2, estimated_duty_2, declaration_id, clearance_status, document_name_1, document_type_1, cloudinary_url_1, upload_date_1, document_name_2, document_type_2, cloudinary_url_2, upload_date_2)`

---

## 4.1 Analyse the Pitfalls in Relations

The TRADE_FLAT table suffers from three classic anomalies and several structural problems:

### 4.1.1 Insertion Anomaly
It is **impossible** to add a new country or port to the system without simultaneously creating a shipment.  
**Example:** We cannot record that the Port of Tokyo exists until a shipment departs from or arrives at it.

### 4.1.2 Update Anomaly
If China changes its ISO code from **CN** to **CHN**, every single row that contains `exporter_country_name = 'China'` or `origin_country_name = 'China'` must be updated.  
**Example:** With 10,000 shipments from China, 10,000 rows must be updated. If even one is missed, the data becomes **inconsistent**.

### 4.1.3 Deletion Anomaly
Deleting the last shipment that involves a particular product or country **permanently destroys** knowledge about that product or country.  
**Example:** If Shipment 4 (the only shipment with Solar Panels) is deleted, all information about Solar Panels (product_name, category, hs_code, duty_rate) is lost.

### 4.1.4 Data Redundancy
- Country name "China" is stored in 4 columns on every row for every China shipment.
- Port details are repeated for every shipment using that port.
- HS Code descriptions are repeated for every shipment item using that code.

### 4.1.5 Repeating Groups (Non-Atomic Attributes)
The table has **product_id_1, product_name_1 … product_id_2, product_name_2** pairs — these are repeating groups violating atomicity. A shipment with 5 products would need 5 sets of columns.

---

## 4.2 First Normal Form (1NF)

### 4.2.1 Identify Dependency

**Violations found in TRADE_FLAT:**
- **Repeating groups:** product columns are numbered (_1, _2), document columns are numbered — not atomic.
- **Multi-valued attributes:** A shipment can have multiple products and multiple documents; these cannot be stored in a single row.
- **No single candidate key** when repeating groups exist.

**Rule for 1NF:** Each cell must hold a single atomic value; no repeating groups; each row must be uniquely identifiable.

### 4.2.2 Apply Normalization to 1NF

**Action:** Eliminate repeating groups by creating separate rows for each product/document combination.

#### BEFORE (TRADE_FLAT — repeating groups)

| shipment_id | … | product_id_1 | product_name_1 | … | product_id_2 | product_name_2 | … |
|---|---|---|---|---|---|---|---|
| 1 | … | 1 | Hydraulic Pump | … | 2 | Circuit Board | … |

#### AFTER 1NF — Two separate relations

**TRADE_1NF_MAIN** *(One row per shipment — no repeating groups)*

| **shipment_id** *(PK)* | shipment_date | shipment_status | transport_mode | exporter_id | exporter_name | exporter_phone | exporter_city | exporter_country_id | exporter_country_name | exporter_iso | importer_id | importer_name | origin_port_id | origin_port_name | origin_country_id | origin_country_name | dest_port_id | dest_port_name | dest_country_id | dest_country_name | clearance_status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|

**TRADE_1NF_ITEMS** *(One row per shipment × product — no repeating groups)*

| **shipment_id, product_id** *(Composite PK)* | product_name | category | hs_code | hs_description | duty_rate | quantity | declared_value | estimated_duty |
|---|---|---|---|---|---|---|---|---|

**TRADE_1NF_DOCS** *(One row per document)*

| **document_id** *(PK)* | shipment_id | document_name | document_type | cloudinary_url | upload_date |
|---|---|---|---|---|---|

**Functional Dependencies now in TRADE_1NF_ITEMS:**  
- `{shipment_id, product_id}` → `{product_name, category, hs_code, quantity, declared_value, estimated_duty}`
- `product_id` → `{product_name, category, hs_code}` ← **partial dependency!**
- `hs_code` → `{hs_description, duty_rate}` ← **transitive dependency!**

---

## 4.3 Second Normal Form (2NF)

### 4.3.1 Identify Dependency

**2NF requires:** No partial dependencies — every non-key attribute must depend on the **whole** composite primary key.

**Partial Dependencies found in TRADE_1NF_ITEMS (PK = shipment_id + product_id):**

| Attribute | Depends on Full PK? | Actual Dependency |
|---|---|---|
| product_name | ❌ No | product_id only |
| category | ❌ No | product_id only |
| hs_code | ❌ No | product_id only |
| hs_description | ❌ No | hs_code only (also transitive) |
| duty_rate | ❌ No | hs_code only (also transitive) |
| quantity | ✅ Yes | (shipment_id, product_id) |
| declared_value | ✅ Yes | (shipment_id, product_id) |
| estimated_duty | ✅ Yes | (shipment_id, product_id) |

**Partial Dependencies found in TRADE_1NF_MAIN (PK = shipment_id):**

| Attribute | Issue |
|---|---|
| exporter_name, exporter_phone, exporter_city | Depends only on exporter_id |
| exporter_country_name, exporter_iso | Depends only on exporter_country_id |
| origin_port_name, origin_country_name | Depends only on origin_port_id |

### 4.3.2 Apply Normalization to 2NF

**Action:** Extract all partially dependent attributes into their own tables.

#### AFTER 2NF — Relations

```
COUNTRIES_2NF(country_id*, country_name, iso_code)

PORTS_2NF(port_id*, port_name, transport_type, country_id→COUNTRIES)

USERS_2NF(user_id*, username, phone, city, country_id→COUNTRIES)

PRODUCTS_2NF(product_id*, product_name, category, hs_code→HS_CODES)

HS_CODES_2NF(hs_code*, description, duty_rate)

SHIPMENTS_2NF(
    shipment_id*, shipment_date, status, transport_mode,
    exporter_id→USERS, importer_id→USERS,
    origin_port_id→PORTS, dest_port_id→PORTS,
    clearance_status
)

SHIPMENT_ITEMS_2NF(
    shipment_id*+, product_id*+, quantity, declared_value, estimated_duty
)

DOCUMENTS_2NF(
    document_id*, document_name, document_type,
    cloudinary_url, upload_date, shipment_id→SHIPMENTS
)
```

#### BEFORE 2NF (TRADE_1NF_ITEMS — partial dependencies)

| shipment_id | product_id | product_name | category | hs_code | hs_desc | duty_rate | quantity | declared_value |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 | Industrial Hydraulic Pump | Machinery | 8413.50 | Hydraulic fluid power pumps | 5.00 | 10 | 25000.00 |
| 1 | 2 | Smartphone Circuit Board | Electronics | 8517.12 | Telephones for cellular networks | 0.00 | 200 | 60000.00 |
| 2 | 3 | Organic Cotton Fabric | Textiles | 5208.21 | Woven fabrics of cotton | 8.50 | 500 | 15000.00 |

#### AFTER 2NF — Decomposed

**PRODUCTS_2NF**

| product_id | product_name | category | hs_code |
|---|---|---|---|
| 1 | Industrial Hydraulic Pump | Machinery | 8413.50 |
| 2 | Smartphone Circuit Board | Electronics | 8517.12 |
| 3 | Organic Cotton Fabric | Textiles | 5208.21 |

**HS_CODES_2NF**

| hs_code | description | duty_rate |
|---|---|---|
| 8413.50 | Hydraulic fluid power pumps | 5.00 |
| 8517.12 | Telephones for cellular networks | 0.00 |
| 5208.21 | Woven fabrics of cotton, bleached | 8.50 |

**SHIPMENT_ITEMS_2NF** *(only shipment-product specific data)*

| shipment_id | product_id | quantity | declared_value | estimated_duty |
|---|---|---|---|---|
| 1 | 1 | 10 | 25000.00 | 1250.00 |
| 1 | 2 | 200 | 60000.00 | 0.00 |
| 2 | 3 | 500 | 15000.00 | 1275.00 |

---

## 4.4 Third Normal Form (3NF)

### 4.4.1 Identify Dependency

**3NF requires:** No transitive dependencies — every non-key attribute must depend **directly** on the primary key, not through another non-key attribute.

**Transitive Dependencies found:**

In **USERS_2NF** (`user_id` → `country_id` → `country_name`, `iso_code`):
- `user_id` → `country_id` (direct)
- `country_id` → `country_name` (transitive via country_id)

In **PORTS_2NF** (`port_id` → `country_id` → `country_name`, `iso_code`):
- `port_id` → `country_id` (direct)
- `country_id` → `country_name` (transitive)

In **SHIPMENTS_2NF** (`shipment_id` → `clearance_status`):
- `clearance_status` is a property of a **customs declaration**, not directly of the shipment. It transitively depends through `declaration_id`.

In **PRODUCTS_2NF** (`product_id` → `hs_code` → `description`, `duty_rate`):
- `product_id` → `hs_code` (direct)
- `hs_code` → `description`, `duty_rate` (transitive)
- Already resolved in 2NF; hs_code should not be stored in PRODUCTS.

### 4.4.2 Apply Normalization to 3NF

**Action:** Remove all transitive dependencies by creating separate tables for each determinant.

#### AFTER 3NF — Final Relations

```
COUNTRIES_3NF(country_id*, country_name, iso_code)

PORTS_3NF(port_id*, port_name, transport_type, country_id→COUNTRIES)

USERS_3NF(user_id*, username, password, role, phone_number,
           address_street, address_city, address_state,
           country_id→COUNTRIES, port_id→PORTS)

PRODUCTS_3NF(product_id*, product_name, category)  ← hs_code removed

HS_CODES_3NF(hs_code*, description, duty_rate)

SHIPMENTS_3NF(
    shipment_id*, shipment_date, status, transport_mode,
    exporter_id→USERS, importer_id→USERS,
    origin_port_id→PORTS, destination_port_id→PORTS
)

SHIPMENT_ITEMS_3NF(
    shipment_id*+, product_id*+,
    hs_code→HS_CODES,         ← Classification per trade item (not per product)
    quantity, declared_value, estimated_duty
)

CUSTOMS_DECLARATION_3NF(
    declaration_id*, shipment_id→SHIPMENTS, clearance_status
)

SHIPMENT_HISTORY_3NF(
    history_id*, shipment_id→SHIPMENTS, status, updated_at
)

DOCUMENTS_3NF(
    document_id*, document_name, document_type, cloudinary_url,
    upload_date, shipment_id→SHIPMENTS, uploaded_by→USERS
)
```

#### BEFORE 3NF (USERS_2NF — transitive dependency)

| user_id | username | phone | city | **country_id** | **country_name** | **iso_code** |
|---|---|---|---|---|---|---|
| 2 | exporter_cn | +86-21-5000 | Shanghai | 2 | **China** | **CN** |
| 3 | importer_us | +1-310-5555 | Long Beach | 1 | **United States** | **US** |
| 5 | exporter_in | +91-22-9999 | Mumbai | 4 | **India** | **IN** |

`country_name` and `iso_code` depend on `country_id`, not directly on `user_id`.

#### AFTER 3NF — Decomposed

**COUNTRIES_3NF** *(separate table for country info)*

| country_id | country_name | iso_code |
|---|---|---|
| 1 | United States | US |
| 2 | China | CN |
| 3 | Germany | DE |
| 4 | India | IN |
| 5 | United Kingdom | GB |

**USERS_3NF** *(country_name and iso_code removed; FK to countries)*

| user_id | username | phone | city | country_id | port_id |
|---|---|---|---|---|---|
| 2 | exporter_cn | +86-21-5000 | Shanghai | 2 | 3 |
| 3 | importer_us | +1-310-5555 | Long Beach | 1 | 1 |
| 5 | exporter_in | +91-22-9999 | Mumbai | 4 | 7 |

---

## 4.5 Boyce-Codd Normal Form (BCNF)

### 4.5.1 Identify Dependency

**BCNF requires:** For every non-trivial functional dependency `X → Y`, `X` must be a **superkey** of the relation.

**Violation found in SHIPMENT_ITEMS_3NF:**

Consider the functional dependency:  
`hs_code` → `duty_rate`

But `hs_code` is **not a superkey** of `SHIPMENT_ITEMS_3NF` (the PK is `{shipment_id, product_id}`).  

However, this is resolved because `duty_rate` has already been moved to `HS_CODES_3NF` and is accessed via the `hs_code` foreign key. The only attributes remaining in `SHIPMENT_ITEMS` that depend solely on `hs_code` are already gone.

**New BCNF violation to demonstrate — consider AGENT_PORT_PRODUCT:**

Suppose we track which product categories a customs agent is authorized to clear at each port:

```
AGENT_PORT_AUTH(agent_id, port_id, category)
```

Functional Dependencies:
- `{agent_id, port_id}` → `category` (an agent at a port handles certain categories)
- `{agent_id, category}` → `port_id` (an agent handles a category at exactly one port)

Both `{agent_id, port_id}` and `{agent_id, category}` are candidate keys.  
But `agent_id → port_id` is possible if each agent works at only one port — then `agent_id` alone determines `port_id`, and since `agent_id` is not a superkey, this violates BCNF.

### 4.5.2 Apply Normalization to BCNF

**Action:** Decompose so that every determinant is a superkey.

#### BEFORE BCNF

**AGENT_PORT_AUTH**

| agent_id | port_id | category |
|---|---|---|
| 4 | 5 | Machinery |
| 4 | 5 | Electronics |
| 7 | 1 | All |

#### AFTER BCNF — Decomposed

**AGENT_PORT_ASSIGNMENT** *(agent_id is superkey — determines their port)*

| agent_id | port_id |
|---|---|
| 4 | 5 |
| 7 | 1 |

**AGENT_CATEGORY_AUTH** *(what categories an agent handles)*

| agent_id | category |
|---|---|
| 4 | Machinery |
| 4 | Electronics |
| 7 | All |

Now every determinant (`agent_id`) is a candidate key in its table → **BCNF satisfied**.

For the core schema (COUNTRIES, USERS, PORTS, etc.), **all relations from 3NF are already in BCNF** since every non-trivial FD has a superkey as its determinant.

---

## 4.6 Fourth Normal Form (4NF)

### 4.6.1 Identify Dependency

**4NF requires:** No non-trivial multi-valued dependencies (MVDs) in a relation, unless the determinant is a superkey.

**Multi-Valued Dependency (MVD) found:**

Consider a scenario where we track user contact information. A user can have multiple phone numbers AND multiple addresses independently of each other:

```
USER_CONTACT(user_id, phone_number, address)
```

**Multi-Valued Dependencies:**
- `user_id` →→ `phone_number` (a user can have many phones)
- `user_id` →→ `address` (a user can have many addresses)

These two facts are **independent** of each other. Storing them together creates spurious combinations.

#### BEFORE 4NF (USER_CONTACT)

| user_id | phone_number | address |
|---|---|---|
| 2 | +86-21-5000 | 100 Pudong Ave, Shanghai |
| 2 | +86-10-6000 | 100 Pudong Ave, Shanghai |
| 2 | +86-21-5000 | 50 Nanjing Rd, Shanghai |
| 2 | +86-10-6000 | 50 Nanjing Rd, Shanghai |

All 4 combinations must be stored even though the phone numbers and addresses are **independent facts**, leading to spurious/redundant rows.

### 4.6.2 Apply Normalization to 4NF

**Action:** Decompose into two separate relations — one per MVD.

#### AFTER 4NF — Decomposed

**USER_PHONES** *(captures only the phone MVD)*

| user_id | phone_number |
|---|---|
| 2 | +86-21-5000 |
| 2 | +86-10-6000 |

**USER_ADDRESSES** *(captures only the address MVD)*

| user_id | address |
|---|---|
| 2 | 100 Pudong Ave, Shanghai |
| 2 | 50 Nanjing Rd, Shanghai |

Now each MVD is captured in its own table → no spurious combination rows → **4NF satisfied**.

**In the main schema:** Similarly, if `SHIPMENT_ITEMS` had independent multi-valued facts (e.g., a product had multiple HS codes AND multiple approved certifications independently), we would decompose them. Since in our design each item has exactly one HS code per shipment, no violation exists.

---

## 4.7 Fifth Normal Form (5NF)

### 4.7.1 Identify Dependency

**5NF (Project-Join Normal Form) requires:** Every join dependency in a relation is implied by the candidate keys — i.e., the table cannot be decomposed into smaller tables that can be re-joined without information loss.

**Join Dependency found:**

Consider the three-way relationship between:
- **Exporter** (which exporters can ship)
- **Port** (which ports they can use)
- **Product Category** (which categories they can export)

```
EXPORTER_PORT_CATEGORY(exporter_id, port_id, category)
```

**Constraint (cyclic constraint):** An exporter ships category C through port P if and only if:
1. Exporter ships through port P.
2. Exporter ships category C.
3. Port P handles category C.

This is a **join dependency**: `*(EP, EC, PC)` where EP = {exporter_id, port_id}, EC = {exporter_id, category}, PC = {port_id, category}.

This **cannot** be decomposed into any two projections without losing information — it requires all three.

#### BEFORE 5NF (EXPORTER_PORT_CATEGORY)

| exporter_id | port_id | category |
|---|---|---|
| 2 | 3 | Electronics |
| 2 | 3 | Machinery |
| 5 | 7 | Textiles |
| 5 | 7 | Agriculture |
| 2 | 7 | Electronics |

Trying to decompose into just two projections (e.g., EXPORTER_PORT and PORT_CATEGORY) and re-joining would generate **spurious tuples** — implying an exporter ships a category through a port they don't actually use for it.

### 4.7.2 Apply Normalization to 5NF

**Action:** Keep the three-way relationship intact as its own table (since it cannot be split without loss), ensuring each row represents a specific, verified combination.

#### AFTER 5NF

**EXPORTER_PORT_CATEGORY** *(5NF — represents an irreducible join dependency)*

| exporter_id | port_id | category |
|---|---|---|
| 2 | 3 | Electronics |
| 2 | 3 | Machinery |
| 5 | 7 | Textiles |
| 5 | 7 | Agriculture |
| 2 | 7 | Electronics |

Supporting tables (to avoid redundancy within the constraint):

**EXPORTER_PORT** *(which ports an exporter uses)*

| exporter_id | port_id |
|---|---|
| 2 | 3 |
| 2 | 7 |
| 5 | 7 |

**EXPORTER_CATEGORY** *(which categories an exporter ships)*

| exporter_id | category |
|---|---|
| 2 | Electronics |
| 2 | Machinery |
| 5 | Textiles |
| 5 | Agriculture |

**PORT_CATEGORY** *(which categories a port handles)*

| port_id | category |
|---|---|
| 3 | Electronics |
| 3 | Machinery |
| 7 | Textiles |
| 7 | Agriculture |
| 7 | Electronics |

The original `EXPORTER_PORT_CATEGORY` is the **join** of all three projections — a valid join dependency implied by the cyclic nature of the three entities. **5NF is satisfied.**

---

## Summary: Normalization Progression

| Normal Form | Problem Eliminated | Tables in Schema |
|---|---|---|
| **Unnormalized** | Repeating groups, multi-valued attributes | 1 (TRADE_FLAT) |
| **1NF** | Repeating columns; non-atomic values | 3 (MAIN, ITEMS, DOCS) |
| **2NF** | Partial dependencies on composite key | 7 (SHIPMENTS, USERS, PRODUCTS, HS_CODES, ITEMS, PORTS, COUNTRIES) |
| **3NF** | Transitive dependencies | 10 (all + CUSTOMS_DECLARATION, SHIPMENT_HISTORY) |
| **BCNF** | Non-superkey determinants | Agent-port split; core schema unchanged |
| **4NF** | Independent multi-valued dependencies | USER_PHONES & USER_ADDRESSES separated |
| **5NF** | Lossy join decompositions (cyclic constraints) | EXPORTER_PORT_CATEGORY as triadic relation |

**The full normalized schema (3NF/BCNF) implemented in the Spring Boot backend contains exactly these 10 tables:**  
`countries` · `ports` · `users` · `products` · `hs_codes` · `shipments` · `shipment_items` · `customs_declaration` · `shipment_history` · `documents`
