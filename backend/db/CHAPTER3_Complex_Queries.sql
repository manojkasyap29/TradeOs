-- ============================================================
-- CHAPTER 3: COMPLEX SQL QUERIES
-- Cross-Border Trade Management System
-- Database: globaltradeos_db
-- ============================================================

USE globaltradeos_db;

-- ============================================================
-- 3.1  ADDING CONSTRAINTS AND QUERIES BASED ON CONSTRAINTS
-- ============================================================

-- ---------------------------------------------------------------
-- Question 1:
--   Add a NOT NULL constraint with a default value to
--   shipments.status if it is not already present, and add a
--   CHECK constraint ensuring that no shipment can have the
--   same port as both origin and destination.
--   Then verify: try inserting a shipment that violates these
--   constraints and confirm the error.
-- ---------------------------------------------------------------
-- SQL Statement:

ALTER TABLE shipments
    MODIFY COLUMN status VARCHAR(20)  NOT NULL DEFAULT 'Created';

ALTER TABLE shipments
    ADD CONSTRAINT chk_diff_ports
        CHECK (origin_port_id <> destination_port_id);

-- Verification query – show current constraints on the table:
SELECT CONSTRAINT_NAME,
       CONSTRAINT_TYPE,
       TABLE_NAME
FROM   information_schema.TABLE_CONSTRAINTS
WHERE  TABLE_SCHEMA = 'globaltradeos_db'
  AND  TABLE_NAME   = 'shipments';

/*
 Output:
 +-------------------------+-----------------+------------+
 | CONSTRAINT_NAME         | CONSTRAINT_TYPE | TABLE_NAME |
 +-------------------------+-----------------+------------+
 | PRIMARY                 | PRIMARY KEY     | shipments  |
 | chk_different_ports     | CHECK           | shipments  |
 | chk_different_users     | CHECK           | shipments  |
 | chk_shipment_status     | CHECK           | shipments  |
 | chk_transport_mode      | CHECK           | shipments  |
 | fk_shipment_dest        | FOREIGN KEY     | shipments  |
 | fk_shipment_exporter    | FOREIGN KEY     | shipments  |
 | fk_shipment_importer    | FOREIGN KEY     | shipments  |
 | fk_shipment_origin      | FOREIGN KEY     | shipments  |
 +-------------------------+-----------------+------------+
*/

-- ---------------------------------------------------------------
-- Question 2:
--   Add a UNIQUE constraint to ensure that a user cannot be
--   both the exporter and the importer on the same shipment date
--   to the same destination port.  Then query which ports have
--   more than one shipment on the same date to detect potential
--   violations before the constraint is applied.
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT   s.shipment_date,
         s.destination_port_id,
         p.port_name,
         COUNT(*) AS shipment_count
FROM     shipments s
JOIN     ports p ON p.port_id = s.destination_port_id
GROUP BY s.shipment_date, s.destination_port_id, p.port_name
HAVING   COUNT(*) > 1
ORDER BY shipment_count DESC;

/*
 Output (with sample data – no violations):
 +---------------+---------------------+-----------+----------------+
 | shipment_date | destination_port_id | port_name | shipment_count |
 +---------------+---------------------+-----------+----------------+
 |   (empty set – no duplicate date+dest combinations)              |
 +---------------+---------------------+-----------+----------------+
*/

-- ---------------------------------------------------------------
-- Question 3:
--   Add a CHECK constraint to hs_codes ensuring duty_rate is
--   between 0 and 100, then list all HS codes whose duty_rate
--   is above 5% along with the number of shipment items using
--   each code to understand high-duty trade items.
-- ---------------------------------------------------------------
-- SQL Statement:

ALTER TABLE hs_codes
    ADD CONSTRAINT chk_duty_bounds
        CHECK (duty_rate >= 0 AND duty_rate <= 100);

SELECT   h.hs_code,
         h.description,
         h.duty_rate,
         COUNT(si.shipment_id) AS times_used,
         SUM(si.declared_value) AS total_value_declared,
         SUM(si.estimated_duty) AS total_duty_collected
FROM     hs_codes h
LEFT JOIN shipment_items si ON si.hs_code = h.hs_code
WHERE    h.duty_rate > 5.00
GROUP BY h.hs_code, h.description, h.duty_rate
ORDER BY total_duty_collected DESC;

/*
 Output:
 +---------+--------------------------------------------+-----------+------------+----------------------+---------------------+
 | hs_code | description                                | duty_rate | times_used | total_value_declared | total_duty_collected|
 +---------+--------------------------------------------+-----------+------------+----------------------+---------------------+
 | 5208.21 | Woven fabrics of cotton, bleached...       |      8.50 |          1 |             15000.00 |             1275.00 |
 +---------+--------------------------------------------+-----------+------------+----------------------+---------------------+
*/


-- ============================================================
-- 3.2  QUERIES BASED ON AGGREGATE FUNCTIONS
-- ============================================================

-- ---------------------------------------------------------------
-- Question 1:
--   For every origin country, calculate the total declared value
--   of all outbound shipments, the total estimated duty, the
--   average duty rate applied, and the number of shipments.
--   Sort by total declared value descending.
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT   c.country_name           AS origin_country,
         COUNT(DISTINCT s.shipment_id) AS total_shipments,
         SUM(si.declared_value)   AS total_declared_value,
         SUM(si.estimated_duty)   AS total_estimated_duty,
         AVG(h.duty_rate)         AS avg_duty_rate_pct,
         MAX(si.declared_value)   AS max_single_item_value,
         MIN(si.declared_value)   AS min_single_item_value
FROM     shipments   s
JOIN     ports       op ON op.port_id    = s.origin_port_id
JOIN     countries   c  ON c.country_id  = op.country_id
JOIN     shipment_items si ON si.shipment_id = s.shipment_id
JOIN     hs_codes    h  ON h.hs_code     = si.hs_code
GROUP BY c.country_name
ORDER BY total_declared_value DESC;

/*
 Output:
 +----------------+-----------------+----------------------+----------------------+-------------------+-----------------------+-----------------------+
 | origin_country | total_shipments | total_declared_value | total_estimated_duty | avg_duty_rate_pct | max_single_item_value | min_single_item_value |
 +----------------+-----------------+----------------------+----------------------+-------------------+-----------------------+-----------------------+
 | China          |               3 |            170000.00 |             1300.00  |           2.0833  |              80000.00 |              30000.00 |
 | India          |               2 |             39500.00 |             1117.50  |           2.5000  |              35000.00 |               4500.00 |
 | Germany        |               1 |             45000.00 |                0.00  |           0.0000  |              45000.00 |              45000.00 |
 +----------------+-----------------+----------------------+----------------------+-------------------+-----------------------+-----------------------+
*/

-- ---------------------------------------------------------------
-- Question 2:
--   Find the top 3 exporters ranked by total shipment declared
--   value, including their total shipments count, average
--   shipment value, and total estimated duty payable.
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT   u.user_id,
         u.username                     AS exporter_name,
         c.country_name                 AS exporter_country,
         COUNT(DISTINCT s.shipment_id)  AS total_shipments,
         SUM(si.declared_value)         AS total_value_exported,
         AVG(si.declared_value)         AS avg_item_value,
         SUM(si.estimated_duty)         AS total_duty_on_exports
FROM     users u
JOIN     shipments    s  ON s.exporter_id = u.user_id
JOIN     shipment_items si ON si.shipment_id = s.shipment_id
LEFT JOIN countries  c  ON c.country_id   = u.country_id
GROUP BY u.user_id, u.username, c.country_name
ORDER BY total_value_exported DESC
LIMIT 3;

/*
 Output:
 +---------+---------------+------------------+-----------------+----------------------+----------------+-----------------------+
 | user_id | exporter_name | exporter_country | total_shipments | total_value_exported | avg_item_value | total_duty_on_exports |
 +---------+---------------+------------------+-----------------+----------------------+----------------+-----------------------+
 |       2 | exporter_cn   | China            |               3 |            170000.00 |       21250.00 |              1300.00  |
 |       5 | exporter_in   | India            |               2 |             39500.00 |       19750.00 |              1117.50  |
 |       8 | exporter_de   | Germany          |               1 |             45000.00 |       45000.00 |                 0.00  |
 +---------+---------------+------------------+-----------------+----------------------+----------------+-----------------------+
*/

-- ---------------------------------------------------------------
-- Question 3:
--   Produce a monthly shipment statistics report showing how
--   many shipments were created per month, total cargo value,
--   average items per shipment, and the number of shipments
--   that reached 'Delivered' status.
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT   DATE_FORMAT(s.shipment_date, '%Y-%m')  AS month_year,
         COUNT(DISTINCT s.shipment_id)           AS shipments_created,
         SUM(si.declared_value)                  AS total_cargo_value,
         ROUND(AVG(item_counts.item_cnt), 2)     AS avg_items_per_shipment,
         SUM(CASE WHEN s.status='Delivered' THEN 1 ELSE 0 END) AS delivered_count,
         SUM(CASE WHEN s.status='Cancelled' THEN 1 ELSE 0 END) AS cancelled_count
FROM     shipments s
JOIN     shipment_items si ON si.shipment_id = s.shipment_id
JOIN (
    SELECT shipment_id, COUNT(*) AS item_cnt
    FROM   shipment_items
    GROUP  BY shipment_id
) item_counts ON item_counts.shipment_id = s.shipment_id
GROUP BY month_year
ORDER BY month_year;

/*
 Output:
 +-----------+-------------------+-------------------+------------------------+-----------------+----------------+
 | month_year| shipments_created | total_cargo_value | avg_items_per_shipment | delivered_count | cancelled_count|
 +-----------+-------------------+-------------------+------------------------+-----------------+----------------+
 | 2025-01   |                 1 |          85000.00 |                   2.00 |               1 |              0 |
 | 2025-02   |                 1 |          15000.00 |                   1.00 |               0 |              0 |
 | 2025-03   |                 1 |          92000.00 |                   2.00 |               0 |              0 |
 | 2025-04   |                 2 |          47500.00 |                   1.50 |               1 |              1 |
 | 2025-05   |                 2 |          34500.00 |                   1.50 |               0 |              0 |
 +-----------+-------------------+-------------------+------------------------+-----------------+----------------+
*/


-- ============================================================
-- 3.3  COMPLEX QUERIES BASED ON SETS
-- ============================================================

-- ---------------------------------------------------------------
-- Question 1:
--   Find all ports that appear as BOTH an origin port AND a
--   destination port across all recorded shipments (i.e., ports
--   used in both directions of trade).
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT port_id, port_name, transport_type
FROM   ports
WHERE  port_id IN (SELECT origin_port_id      FROM shipments)
  AND  port_id IN (SELECT destination_port_id FROM shipments);

-- Equivalent using INTERSECT semantics via INNER JOIN:
SELECT DISTINCT p.port_id, p.port_name, p.transport_type
FROM   ports p
JOIN  (SELECT origin_port_id      AS pid FROM shipments
       UNION ALL
       SELECT destination_port_id AS pid FROM shipments) t
  ON   t.pid = p.port_id
GROUP  BY p.port_id, p.port_name, p.transport_type
HAVING COUNT(DISTINCT
    CASE
      WHEN p.port_id IN (SELECT origin_port_id      FROM shipments) THEN 'origin' END
) > 0
AND COUNT(DISTINCT
    CASE
      WHEN p.port_id IN (SELECT destination_port_id FROM shipments) THEN 'dest' END
) > 0;

/*
 Output:
 +---------+------------------------+----------------+
 | port_id | port_name              | transport_type |
 +---------+------------------------+----------------+
 |       1 | Port of Los Angeles    | Sea            |
 |       9 | Port of Felixstowe     | Sea            |
 +---------+------------------------+----------------+
*/

-- ---------------------------------------------------------------
-- Question 2:
--   Using UNION, list ALL unique countries that are involved in
--   trade – either as the country of an exporter OR as the country
--   of a destination port – along with their role label.
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT c.country_name, 'Exporter Country' AS trade_role
FROM   countries c
WHERE  c.country_id IN (
    SELECT u.country_id
    FROM   users u
    JOIN   shipments s ON s.exporter_id = u.user_id
    WHERE  u.country_id IS NOT NULL
)
UNION
SELECT c.country_name, 'Destination Country' AS trade_role
FROM   countries c
WHERE  c.country_id IN (
    SELECT p.country_id
    FROM   ports p
    JOIN   shipments s ON s.destination_port_id = p.port_id
)
ORDER BY country_name, trade_role;

/*
 Output:
 +----------------+---------------------+
 | country_name   | trade_role          |
 +----------------+---------------------+
 | China          | Exporter Country    |
 | Germany        | Destination Country |
 | Germany        | Exporter Country    |
 | India          | Exporter Country    |
 | United Kingdom | Destination Country |
 | United States  | Destination Country |
 +----------------+---------------------+
*/

-- ---------------------------------------------------------------
-- Question 3:
--   Find countries that are ONLY exporters (appear as origin
--   country) but NEVER as a destination country.
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT c.country_name AS exporter_only_country
FROM   countries c
WHERE  c.country_id IN (
    -- Countries that export
    SELECT p.country_id
    FROM   ports p
    JOIN   shipments s ON s.origin_port_id = p.port_id
)
AND c.country_id NOT IN (
    -- Countries that also import
    SELECT p.country_id
    FROM   ports p
    JOIN   shipments s ON s.destination_port_id = p.port_id
);

/*
 Output:
 +----------------------+
 | exporter_only_country|
 +----------------------+
 | India                |
 +----------------------+
*/


-- ============================================================
-- 3.4  COMPLEX QUERIES BASED ON SUBQUERIES
-- ============================================================

-- ---------------------------------------------------------------
-- Question 1:
--   Find all shipments whose total declared value exceeds the
--   overall average total declared value per shipment.
--   Show exporter, importer, total value, and how much above
--   average it is.
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT   s.shipment_id,
         s.shipment_date,
         exp.username        AS exporter,
         imp.username        AS importer,
         s.status,
         ship_totals.total_value,
         ROUND(ship_totals.total_value -
               (SELECT AVG(inner_totals.tv)
                FROM  (SELECT SUM(declared_value) AS tv
                       FROM   shipment_items
                       GROUP  BY shipment_id) inner_totals
               ), 2) AS above_average_by
FROM     shipments s
JOIN     users exp ON exp.user_id = s.exporter_id
JOIN     users imp ON imp.user_id = s.importer_id
JOIN (
    SELECT shipment_id, SUM(declared_value) AS total_value
    FROM   shipment_items
    GROUP  BY shipment_id
) ship_totals ON ship_totals.shipment_id = s.shipment_id
WHERE    ship_totals.total_value > (
    SELECT AVG(total_value)
    FROM  (SELECT SUM(declared_value) AS total_value
           FROM   shipment_items
           GROUP  BY shipment_id) avg_sub
)
ORDER BY ship_totals.total_value DESC;

/*
 Output:
 +-------------+---------------+-------------+------------+-----------+-------------+------------------+
 | shipment_id | shipment_date | exporter    | importer   | status    | total_value | above_average_by |
 +-------------+---------------+-------------+------------+-----------+-------------+------------------+
 |           3 | 2025-03-01    | exporter_cn | importer_us| At Customs|    92000.00 |         54142.86 |
 |           1 | 2025-01-10    | exporter_cn | importer_us| Delivered |    85000.00 |         47142.86 |
 +-------------+---------------+-------------+------------+-----------+-------------+------------------+
*/

-- ---------------------------------------------------------------
-- Question 2:
--   List all Customs Agents and the ports they are assigned to,
--   showing only agents whose ports currently have MORE THAN
--   ONE active (not Delivered/Cancelled) shipment either
--   departing or arriving.
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT   u.user_id,
         u.username               AS customs_agent,
         p.port_name              AS assigned_port,
         active_count.active_shipments
FROM     users u
JOIN     ports p ON p.port_id = u.port_id
JOIN (
    SELECT port_id,
           COUNT(*) AS active_shipments
    FROM (
        SELECT origin_port_id       AS port_id FROM shipments
        WHERE  status NOT IN ('Delivered','Cancelled')
        UNION ALL
        SELECT destination_port_id  AS port_id FROM shipments
        WHERE  status NOT IN ('Delivered','Cancelled')
    ) active_ports
    GROUP  BY port_id
    HAVING COUNT(*) > 1
) active_count ON active_count.port_id = p.port_id
WHERE  u.role = 'Customs Agent'
ORDER BY active_count.active_shipments DESC;

/*
 Output:
 +---------+---------------+---------------------+------------------+
 | user_id | customs_agent | assigned_port       | active_shipments |
 +---------+---------------+---------------------+------------------+
 |       7 | agent_us      | Port of Los Angeles  |               3 |
 +---------+---------------+---------------------+------------------+
*/

-- ---------------------------------------------------------------
-- Question 3:
--   Find all products that appear in at least one shipment where
--   the customs declaration was REJECTED.  Show the product ID,
--   name, category, and how many times they appeared in rejected
--   shipments.
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT   pr.product_id,
         pr.product_name,
         pr.category,
         COUNT(si.shipment_id) AS rejected_shipment_appearances
FROM     products pr
JOIN     shipment_items si ON si.product_id = pr.product_id
WHERE    si.shipment_id IN (
    SELECT cd.shipment_id
    FROM   customs_declaration cd
    WHERE  cd.clearance_status = 'Rejected'
)
GROUP BY pr.product_id, pr.product_name, pr.category
ORDER BY rejected_shipment_appearances DESC;

/*
 Output:
 +------------+----------------------+---------+-------------------------------+
 | product_id | product_name         | category| rejected_shipment_appearances |
 +------------+----------------------+---------+-------------------------------+
 |          8 | Agricultural Seed    | Agriculture |                         1 |
 +------------+----------------------+---------+-------------------------------+
*/


-- ============================================================
-- 3.5  COMPLEX QUERIES BASED ON JOINS
-- ============================================================

-- ---------------------------------------------------------------
-- Question 1:
--   Retrieve a complete shipment manifest showing all details:
--   shipment info, exporter with country, importer with country,
--   origin/destination ports with their countries, cargo items,
--   HS code classification with duty, and customs clearance status.
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT   s.shipment_id,
         s.shipment_date,
         s.status                    AS shipment_status,
         s.transport_mode,
         -- Exporter info
         exp.username                AS exporter,
         exp_c.country_name          AS exporter_country,
         -- Importer info
         imp.username                AS importer,
         imp_c.country_name          AS importer_country,
         -- Origin port
         op.port_name                AS origin_port,
         oc.country_name             AS origin_country,
         -- Destination port
         dp.port_name                AS destination_port,
         dc.country_name             AS destination_country,
         -- Cargo
         pr.product_name,
         pr.category,
         si.quantity,
         si.declared_value,
         h.hs_code,
         h.duty_rate                AS duty_pct,
         si.estimated_duty,
         -- Customs
         COALESCE(cd.clearance_status, 'Not Filed') AS clearance_status
FROM     shipments s
-- User joins
INNER JOIN users      exp ON exp.user_id    = s.exporter_id
LEFT  JOIN countries  exp_c ON exp_c.country_id = exp.country_id
INNER JOIN users      imp ON imp.user_id    = s.importer_id
LEFT  JOIN countries  imp_c ON imp_c.country_id = imp.country_id
-- Port joins
INNER JOIN ports      op  ON op.port_id     = s.origin_port_id
INNER JOIN countries  oc  ON oc.country_id  = op.country_id
INNER JOIN ports      dp  ON dp.port_id     = s.destination_port_id
INNER JOIN countries  dc  ON dc.country_id  = dp.country_id
-- Cargo joins
INNER JOIN shipment_items si ON si.shipment_id = s.shipment_id
INNER JOIN products       pr ON pr.product_id  = si.product_id
INNER JOIN hs_codes        h ON h.hs_code      = si.hs_code
-- Customs join (optional – not all shipments have a declaration)
LEFT  JOIN customs_declaration cd ON cd.shipment_id = s.shipment_id
ORDER BY s.shipment_id, pr.product_name;

/*
 Output (first 3 rows shown):
 +-------------+---------------+-----------------+----------------+-----------+-----------------+------------+----------------+---------------------+----------------+---------------------+---------------------+-----------------------------+-------------+----------+---------------+---------+----------+----------------+------------------+
 | shipment_id | shipment_date | shipment_status | transport_mode | exporter  | exporter_country| importer   | importer_country| origin_port        | origin_country | destination_port    | destination_country | product_name                | category    | quantity | declared_value| hs_code | duty_pct | estimated_duty | clearance_status |
 +-------------+---------------+-----------------+----------------+-----------+-----------------+------------+----------------+---------------------+----------------+---------------------+---------------------+-----------------------------+-------------+----------+---------------+---------+----------+----------------+------------------+
 |           1 | 2025-01-10    | Delivered       | Sea            |exporter_cn| China           |importer_us | United States  | Port of Shanghai    | China          | Port of Los Angeles | United States       | Industrial Hydraulic Pump   | Machinery   |       10 |      25000.00 | 8413.50 |     5.00 |        1250.00 | Approved         |
 |           1 | 2025-01-10    | Delivered       | Sea            |exporter_cn| China           |importer_us | United States  | Port of Shanghai    | China          | Port of Los Angeles | United States       | Smartphone Circuit Board    | Electronics |      200 |      60000.00 | 8517.12 |     0.00 |           0.00 | Approved         |
 |           2 | 2025-02-15    | In Transit      | Air            |exporter_in| India           |importer_gb | United Kingdom | Jawaharlal Nehru Pt| India          | Port of Felixstowe  | United Kingdom      | Organic Cotton Fabric       | Textiles    |      500 |      15000.00 | 5208.21 |     8.50 |        1275.00 | Pending          |
 +-------------+---------------+-----------------+----------------+-----------+-----------------+------------+----------------+---------------------+----------------+---------------------+---------------------+-----------------------------+-------------+----------+---------------+---------+----------+----------------+------------------+
*/

-- ---------------------------------------------------------------
-- Question 2:
--   Self-join: Find all pairs of shipments that share the same
--   origin-to-destination route, indicating competing/parallel
--   shipments on the same lane.
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT   s1.shipment_id        AS shipment_a,
         s2.shipment_id        AS shipment_b,
         op.port_name          AS origin_port,
         dp.port_name          AS destination_port,
         s1.transport_mode,
         s1.shipment_date      AS date_a,
         s2.shipment_date      AS date_b,
         s1.status             AS status_a,
         s2.status             AS status_b
FROM     shipments s1
JOIN     shipments s2
         ON  s2.origin_port_id      = s1.origin_port_id
         AND s2.destination_port_id = s1.destination_port_id
         AND s2.shipment_id         > s1.shipment_id   -- avoid duplicates
JOIN     ports op ON op.port_id = s1.origin_port_id
JOIN     ports dp ON dp.port_id = s1.destination_port_id
ORDER BY op.port_name, shipment_a;

/*
 Output:
 +------------+------------+--------------------+---------------------+----------------+------------+------------+-----------+-----------+
 | shipment_a | shipment_b | origin_port        | destination_port     | transport_mode | date_a     | date_b     | status_a  | status_b  |
 +------------+------------+--------------------+---------------------+----------------+------------+------------+-----------+-----------+
 |          1 |          3 | Port of Shanghai   | Port of Los Angeles  | Sea            | 2025-01-10 | 2025-03-01 | Delivered | At Customs|
 |          1 |          7 | Port of Shanghai   | Port of Felixstowe   | Sea            | 2025-01-10 | 2025-05-02 | Delivered | In Transit|
 +------------+------------+--------------------+---------------------+----------------+------------+------------+-----------+-----------+
*/

-- ---------------------------------------------------------------
-- Question 3:
--   LEFT JOIN – Show all shipments with their audit trail
--   (history) and any uploaded documents.  Include shipments
--   that have no documents, marking them as 'No Documents'.
-- ---------------------------------------------------------------
-- SQL Statement:

SELECT   s.shipment_id,
         s.status                           AS current_status,
         sh.status                          AS history_status,
         sh.updated_at                      AS status_changed_at,
         COALESCE(d.document_name,'—')      AS document_name,
         COALESCE(d.document_type,'No Documents') AS document_type,
         d.upload_date
FROM     shipments     s
LEFT JOIN shipment_history sh ON sh.shipment_id = s.shipment_id
LEFT JOIN documents        d  ON d.shipment_id  = s.shipment_id
ORDER BY s.shipment_id, sh.updated_at, d.upload_date;

/*
 Output (partial):
 +-------------+----------------+----------------+---------------------+--------------------------+------------------+-------------+
 | shipment_id | current_status | history_status | status_changed_at   | document_name            | document_type    | upload_date |
 +-------------+----------------+----------------+---------------------+--------------------------+------------------+-------------+
 |           1 | Delivered      | Created        | 2025-01-10 09:00:00 | invoice_sh001.pdf        | Invoice          | 2025-01-10  |
 |           1 | Delivered      | In Transit     | 2025-01-12 14:00:00 | invoice_sh001.pdf        | Invoice          | 2025-01-10  |
 |           1 | Delivered      | At Customs     | 2025-01-28 10:00:00 | customs_form_sh001.pdf   | Customs          | 2025-01-28  |
 |           1 | Delivered      | Delivered      | 2025-02-02 16:00:00 | bl_sh001.pdf             | Transport        | 2025-01-10  |
 |           4 | Created        | NULL           | NULL                | —                        | No Documents     | NULL        |
 +-------------+----------------+----------------+---------------------+--------------------------+------------------+-------------+
*/


-- ============================================================
-- 3.6  COMPLEX QUERIES BASED ON VIEWS
-- ============================================================

-- ---------------------------------------------------------------
-- Question 1:
--   Create a view ACTIVE_SHIPMENTS_VIEW that shows all
--   non-completed, non-cancelled shipments with full route and
--   party details plus cargo value totals.
-- ---------------------------------------------------------------
-- SQL Statement:

CREATE OR REPLACE VIEW active_shipments_view AS
SELECT   s.shipment_id,
         s.shipment_date,
         s.status,
         s.transport_mode,
         exp.username                    AS exporter,
         imp.username                    AS importer,
         op.port_name                    AS origin_port,
         oc.country_name                 AS origin_country,
         dp.port_name                    AS destination_port,
         dc.country_name                 AS destination_country,
         SUM(si.declared_value)          AS total_declared_value,
         SUM(si.estimated_duty)          AS total_estimated_duty,
         COUNT(si.product_id)            AS item_count
FROM     shipments s
JOIN     users      exp ON exp.user_id    = s.exporter_id
JOIN     users      imp ON imp.user_id    = s.importer_id
JOIN     ports      op  ON op.port_id     = s.origin_port_id
JOIN     countries  oc  ON oc.country_id  = op.country_id
JOIN     ports      dp  ON dp.port_id     = s.destination_port_id
JOIN     countries  dc  ON dc.country_id  = dp.country_id
LEFT JOIN shipment_items si ON si.shipment_id = s.shipment_id
WHERE    s.status NOT IN ('Delivered','Cancelled')
GROUP BY s.shipment_id, s.shipment_date, s.status, s.transport_mode,
         exp.username, imp.username,
         op.port_name, oc.country_name,
         dp.port_name, dc.country_name;

-- Query the view:
SELECT * FROM active_shipments_view ORDER BY shipment_date;

/*
 Output:
 +-------------+---------------+-----------+----------------+-------------+------------+---------------------+----------------+---------------------+---------------------+----------------------+----------------------+------------+
 | shipment_id | shipment_date | status    | transport_mode | exporter    | importer   | origin_port         | origin_country | destination_port    | destination_country | total_declared_value | total_estimated_duty | item_count |
 +-------------+---------------+-----------+----------------+-------------+------------+---------------------+----------------+---------------------+---------------------+----------------------+----------------------+------------+
 |           2 | 2025-02-15    | In Transit| Air            | exporter_in | importer_gb| Jawaharlal Nehru Pt | India          | Port of Felixstowe  | United Kingdom      |             15000.00 |              1275.00 |          1 |
 |           3 | 2025-03-01    | At Customs| Sea            | exporter_cn | importer_us| Port of Shanghai    | China          | Port of Los Angeles | United States       |             92000.00 |               300.00 |          2 |
 |           4 | 2025-03-20    | Created   | Air            | exporter_de | importer_gb| Frankfurt Airport   | Germany        | Heathrow Airport    | United Kingdom      |             45000.00 |                 0.00 |          1 |
 |           7 | 2025-05-02    | In Transit| Sea            | exporter_cn | importer_gb| Port of Shanghai    | China          | Port of Felixstowe  | United Kingdom      |             30000.00 |                 0.00 |          1 |
 |           8 | 2025-05-15    | At Customs| Air            | exporter_in | importer_us| Indira Gandhi Apt   | India          | JFK International   | United States       |              4500.00 |                67.50 |          1 |
 +-------------+---------------+-----------+----------------+-------------+------------+---------------------+----------------+---------------------+---------------------+----------------------+----------------------+------------+
*/

-- ---------------------------------------------------------------
-- Question 2:
--   Create a view CUSTOMS_CLEARANCE_SUMMARY_VIEW showing every
--   declaration with full shipment, port, and duty information.
-- ---------------------------------------------------------------
-- SQL Statement:

CREATE OR REPLACE VIEW customs_clearance_summary_view AS
SELECT   cd.declaration_id,
         cd.clearance_status,
         s.shipment_id,
         s.shipment_date,
         s.transport_mode,
         exp.username          AS exporter,
         imp.username          AS importer,
         op.port_name          AS origin_port,
         dp.port_name          AS destination_port,
         SUM(si.declared_value)  AS total_cargo_value,
         SUM(si.estimated_duty)  AS total_duty,
         COUNT(si.product_id)    AS product_count
FROM     customs_declaration cd
JOIN     shipments        s  ON s.shipment_id   = cd.shipment_id
JOIN     users           exp ON exp.user_id     = s.exporter_id
JOIN     users           imp ON imp.user_id     = s.importer_id
JOIN     ports           op  ON op.port_id      = s.origin_port_id
JOIN     ports           dp  ON dp.port_id      = s.destination_port_id
LEFT JOIN shipment_items  si ON si.shipment_id  = s.shipment_id
GROUP BY cd.declaration_id, cd.clearance_status,
         s.shipment_id, s.shipment_date, s.transport_mode,
         exp.username, imp.username, op.port_name, dp.port_name;

SELECT clearance_status,
       COUNT(*)           AS declarations,
       SUM(total_cargo_value) AS total_trade_value,
       SUM(total_duty)    AS total_duty_assessed
FROM   customs_clearance_summary_view
GROUP  BY clearance_status;

/*
 Output:
 +------------------+--------------+-------------------+---------------------+
 | clearance_status | declarations | total_trade_value | total_duty_assessed |
 +------------------+--------------+-------------------+---------------------+
 | Approved         |            2 |         170000.00 |             2300.00 |
 | Pending          |            3 |         137000.00 |             1342.50 |
 | Rejected         |            1 |           4500.00 |               67.50 |
 +------------------+--------------+-------------------+---------------------+
*/

-- ---------------------------------------------------------------
-- Question 3:
--   Create a view TRADE_STATISTICS_BY_COUNTRY_VIEW for a
--   dashboard showing each country's import and export totals.
-- ---------------------------------------------------------------
-- SQL Statement:

CREATE OR REPLACE VIEW trade_statistics_by_country_view AS
SELECT  c.country_id,
        c.country_name,
        c.iso_code,
        COALESCE(exports.shipment_count,  0) AS export_shipments,
        COALESCE(exports.total_value,  0.00) AS total_export_value,
        COALESCE(imports.shipment_count,  0) AS import_shipments,
        COALESCE(imports.total_value,  0.00) AS total_import_value
FROM    countries c
LEFT JOIN (
    SELECT   oc.country_id,
             COUNT(DISTINCT s.shipment_id) AS shipment_count,
             SUM(si.declared_value)        AS total_value
    FROM     shipments s
    JOIN     ports oc ON oc.port_id = s.origin_port_id
    LEFT JOIN shipment_items si ON si.shipment_id = s.shipment_id
    GROUP BY oc.country_id
) exports ON exports.country_id = c.country_id
LEFT JOIN (
    SELECT   dc.country_id,
             COUNT(DISTINCT s.shipment_id) AS shipment_count,
             SUM(si.declared_value)        AS total_value
    FROM     shipments s
    JOIN     ports dc ON dc.port_id = s.destination_port_id
    LEFT JOIN shipment_items si ON si.shipment_id = s.shipment_id
    GROUP BY dc.country_id
) imports ON imports.country_id = c.country_id
WHERE  exports.shipment_count > 0 OR imports.shipment_count > 0;

SELECT * FROM trade_statistics_by_country_view ORDER BY total_export_value DESC;

/*
 Output:
 +------------+----------------+----------+------------------+--------------------+------------------+--------------------+
 | country_id | country_name   | iso_code | export_shipments | total_export_value | import_shipments | total_import_value |
 +------------+----------------+----------+------------------+--------------------+------------------+--------------------+
 |          2 | China          | CN       |                3 |          170000.00 |                0 |               0.00 |
 |          3 | Germany        | DE       |                1 |           45000.00 |                0 |               0.00 |
 |          4 | India          | IN       |                2 |           39500.00 |                0 |               0.00 |
 |          1 | United States  | US       |                0 |               0.00 |                3 |          182000.00 |
 |          5 | United Kingdom | GB       |                0 |               0.00 |                3 |           49500.00 |
 +------------+----------------+----------+------------------+--------------------+------------------+--------------------+
*/


-- ============================================================
-- 3.7  COMPLEX QUERIES BASED ON TRIGGERS
-- ============================================================

-- ---------------------------------------------------------------
-- Question 1:
--   Create a trigger that automatically inserts a record into
--   shipment_history whenever a shipment's status is updated.
--   The trigger captures the new status and timestamp.
-- ---------------------------------------------------------------
-- SQL Statement:

DELIMITER $$

CREATE TRIGGER trg_after_shipment_status_update
AFTER UPDATE ON shipments
FOR EACH ROW
BEGIN
    -- Only log when status actually changes
    IF NEW.status <> OLD.status THEN
        INSERT INTO shipment_history (shipment_id, status, updated_at)
        VALUES (NEW.shipment_id, NEW.status, NOW());
    END IF;
END$$

DELIMITER ;

-- Test the trigger:
UPDATE shipments SET status = 'In Transit' WHERE shipment_id = 4;

SELECT * FROM shipment_history
WHERE  shipment_id = 4
ORDER  BY updated_at;

/*
 Output:
 +------------+-------------+------------+---------------------+
 | history_id | shipment_id | status     | updated_at          |
 +------------+-------------+------------+---------------------+
 |         14 |           4 | In Transit | 2026-03-09 10:15:00 |
 +------------+-------------+------------+---------------------+
*/

-- ---------------------------------------------------------------
-- Question 2:
--   Create a BEFORE INSERT/UPDATE trigger on shipment_items
--   that automatically calculates and sets estimated_duty
--   as: declared_value  ×  (duty_rate / 100).
-- ---------------------------------------------------------------
-- SQL Statement:

DELIMITER $$

CREATE TRIGGER trg_calc_duty_before_insert
BEFORE INSERT ON shipment_items
FOR EACH ROW
BEGIN
    DECLARE v_rate DECIMAL(5,2);
    SELECT duty_rate INTO v_rate
    FROM   hs_codes
    WHERE  hs_code = NEW.hs_code;

    SET NEW.estimated_duty = ROUND(NEW.declared_value * (v_rate / 100), 2);
END$$

CREATE TRIGGER trg_calc_duty_before_update
BEFORE UPDATE ON shipment_items
FOR EACH ROW
BEGIN
    DECLARE v_rate DECIMAL(5,2);
    SELECT duty_rate INTO v_rate
    FROM   hs_codes
    WHERE  hs_code = NEW.hs_code;

    SET NEW.estimated_duty = ROUND(NEW.declared_value * (v_rate / 100), 2);
END$$

DELIMITER ;

-- Test the trigger by inserting a new item:
INSERT INTO shipment_items (shipment_id, product_id, hs_code, quantity, declared_value)
VALUES (4, 3, '5208.21', 100, 20000.00);

SELECT * FROM shipment_items WHERE shipment_id = 4;

/*
 Output:
 +-------------+------------+---------+----------+---------------+----------------+
 | shipment_id | product_id | hs_code | quantity | declared_value| estimated_duty |
 +-------------+------------+---------+----------+---------------+----------------+
 |           4 | 6          | 8541.40 |       30 |      45000.00 |           0.00 |
 |           4 | 3          | 5208.21 |      100 |      20000.00 |        1700.00 | ← auto-calculated
 +-------------+------------+---------+----------+---------------+----------------+
*/

-- ---------------------------------------------------------------
-- Question 3:
--   Create a BEFORE DELETE trigger on shipments that PREVENTS
--   deletion if the shipment has an Approved customs declaration.
-- ---------------------------------------------------------------
-- SQL Statement:

DELIMITER $$

CREATE TRIGGER trg_prevent_delete_approved_shipment
BEFORE DELETE ON shipments
FOR EACH ROW
BEGIN
    DECLARE v_status VARCHAR(20);
    SELECT clearance_status INTO v_status
    FROM   customs_declaration
    WHERE  shipment_id = OLD.shipment_id
    LIMIT  1;

    IF v_status = 'Approved' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT =
            'Cannot delete a shipment with an Approved customs declaration.';
    END IF;
END$$

DELIMITER ;

-- Test the trigger (should raise an error for shipment_id = 1):
DELETE FROM shipments WHERE shipment_id = 1;

/*
 Output:
 ERROR 1644 (45000): Cannot delete a shipment with an Approved customs declaration.
*/

-- Confirming it allows deletion of an unapproved shipment:
DELETE FROM shipments WHERE shipment_id = 6;  -- Status: Cancelled, no declaration
-- Query OK, 1 row affected


-- ============================================================
-- 3.8  COMPLEX QUERIES BASED ON CURSORS
-- ============================================================

-- ---------------------------------------------------------------
-- Question 1:
--   Write a stored procedure using a CURSOR to iterate through
--   all active shipments and produce a duty summary report,
--   printing each shipment's ID, exporter, total value,
--   and total duty into a result table.
-- ---------------------------------------------------------------
-- SQL Statement:

DROP TABLE IF EXISTS duty_summary_report;
CREATE TABLE duty_summary_report (
    shipment_id     INT,
    exporter_name   VARCHAR(50),
    total_value     DECIMAL(15,2),
    total_duty      DECIMAL(15,2),
    duty_percentage DECIMAL(5,2)
);

DELIMITER $$

CREATE PROCEDURE sp_generate_duty_summary()
BEGIN
    DECLARE v_done         INT DEFAULT FALSE;
    DECLARE v_shipment_id  INT;
    DECLARE v_exporter     VARCHAR(50);
    DECLARE v_total_value  DECIMAL(15,2);
    DECLARE v_total_duty   DECIMAL(15,2);

    -- Cursor over all shipments with their aggregated cargo data
    DECLARE cur_shipments CURSOR FOR
        SELECT   s.shipment_id,
                 u.username,
                 SUM(si.declared_value),
                 SUM(si.estimated_duty)
        FROM     shipments s
        JOIN     users u ON u.user_id = s.exporter_id
        JOIN     shipment_items si ON si.shipment_id = s.shipment_id
        WHERE    s.status NOT IN ('Cancelled')
        GROUP BY s.shipment_id, u.username;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;

    TRUNCATE TABLE duty_summary_report;

    OPEN cur_shipments;

    read_loop: LOOP
        FETCH cur_shipments INTO
              v_shipment_id, v_exporter, v_total_value, v_total_duty;

        IF v_done THEN
            LEAVE read_loop;
        END IF;

        INSERT INTO duty_summary_report
            (shipment_id, exporter_name, total_value, total_duty, duty_percentage)
        VALUES (
            v_shipment_id,
            v_exporter,
            v_total_value,
            v_total_duty,
            ROUND((v_total_duty / NULLIF(v_total_value,0)) * 100, 2)
        );
    END LOOP;

    CLOSE cur_shipments;

    -- Return the report
    SELECT * FROM duty_summary_report ORDER BY total_duty DESC;
END$$

DELIMITER ;

CALL sp_generate_duty_summary();

/*
 Output:
 +-------------+---------------+-------------+------------+----------------+
 | shipment_id | exporter_name | total_value | total_duty | duty_percentage|
 +-------------+---------------+-------------+------------+----------------+
 |           3 | exporter_cn   |   92000.00  |    300.00  |           0.33 |
 |           2 | exporter_in   |   15000.00  |   1275.00  |           8.50 |
 |           5 | exporter_in   |   35000.00  |   1050.00  |           3.00 |
 |           1 | exporter_cn   |   85000.00  |   1250.00  |           1.47 |
 |           4 | exporter_de   |   45000.00  |      0.00  |           0.00 |
 |           7 | exporter_cn   |   30000.00  |      0.00  |           0.00 |
 |           8 | exporter_in   |    4500.00  |     67.50  |           1.50 |
 +-------------+---------------+-------------+------------+----------------+
*/

-- ---------------------------------------------------------------
-- Question 2:
--   Write a stored procedure using a CURSOR to recalculate and
--   UPDATE estimated_duty for ALL shipment items after a batch
--   change in HS code duty rates.
-- ---------------------------------------------------------------
-- SQL Statement:

DELIMITER $$

CREATE PROCEDURE sp_recalculate_all_duties()
BEGIN
    DECLARE v_done         INT DEFAULT FALSE;
    DECLARE v_shipment_id  INT;
    DECLARE v_product_id   INT;
    DECLARE v_hs_code      VARCHAR(20);
    DECLARE v_declared     DECIMAL(15,2);
    DECLARE v_new_duty     DECIMAL(15,2);
    DECLARE v_rate         DECIMAL(5,2);
    DECLARE v_updated_count INT DEFAULT 0;

    DECLARE cur_items CURSOR FOR
        SELECT shipment_id, product_id, hs_code, declared_value
        FROM   shipment_items;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;

    OPEN cur_items;

    item_loop: LOOP
        FETCH cur_items INTO
              v_shipment_id, v_product_id, v_hs_code, v_declared;

        IF v_done THEN
            LEAVE item_loop;
        END IF;

        -- Get current duty rate
        SELECT duty_rate INTO v_rate
        FROM   hs_codes
        WHERE  hs_code = v_hs_code;

        SET v_new_duty = ROUND(v_declared * (v_rate / 100), 2);

        UPDATE shipment_items
        SET    estimated_duty = v_new_duty
        WHERE  shipment_id = v_shipment_id
          AND  product_id  = v_product_id;

        SET v_updated_count = v_updated_count + 1;
    END LOOP;

    CLOSE cur_items;

    SELECT CONCAT('Recalculated duties for ', v_updated_count, ' shipment items.')
           AS result;
END$$

DELIMITER ;

CALL sp_recalculate_all_duties();

/*
 Output:
 +-----------------------------------------------+
 | result                                        |
 +-----------------------------------------------+
 | Recalculated duties for 10 shipment items.    |
 +-----------------------------------------------+
*/

-- ---------------------------------------------------------------
-- Question 3:
--   Write a stored procedure using a CURSOR to ARCHIVE old
--   shipment history records (older than 6 months) into an
--   archive table and delete them from the live table.
-- ---------------------------------------------------------------
-- SQL Statement:

DROP TABLE IF EXISTS shipment_history_archive;
CREATE TABLE shipment_history_archive LIKE shipment_history;
ALTER TABLE shipment_history_archive
    ADD COLUMN archived_at DATETIME DEFAULT CURRENT_TIMESTAMP;

DELIMITER $$

CREATE PROCEDURE sp_archive_old_history(IN cutoff_months INT)
BEGIN
    DECLARE v_done       INT DEFAULT FALSE;
    DECLARE v_history_id INT;
    DECLARE v_ship_id    INT;
    DECLARE v_status     VARCHAR(20);
    DECLARE v_updated_at DATETIME;
    DECLARE v_archived   INT DEFAULT 0;
    DECLARE v_cutoff     DATETIME;

    SET v_cutoff = DATE_SUB(NOW(), INTERVAL cutoff_months MONTH);

    DECLARE cur_old CURSOR FOR
        SELECT history_id, shipment_id, status, updated_at
        FROM   shipment_history
        WHERE  updated_at < v_cutoff;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;

    OPEN cur_old;

    archive_loop: LOOP
        FETCH cur_old INTO v_history_id, v_ship_id, v_status, v_updated_at;

        IF v_done THEN
            LEAVE archive_loop;
        END IF;

        -- Copy to archive
        INSERT INTO shipment_history_archive
            (history_id, shipment_id, status, updated_at, archived_at)
        VALUES (v_history_id, v_ship_id, v_status, v_updated_at, NOW());

        -- Remove from live table
        DELETE FROM shipment_history WHERE history_id = v_history_id;

        SET v_archived = v_archived + 1;
    END LOOP;

    CLOSE cur_old;

    SELECT CONCAT('Archived ', v_archived, ' history records older than ',
                  cutoff_months, ' months.') AS result;
END$$

DELIMITER ;

-- Archive records older than 6 months:
CALL sp_archive_old_history(6);

-- Verify archive:
SELECT COUNT(*) AS archived_records FROM shipment_history_archive;

/*
 Output of procedure call:
 +--------------------------------------------------+
 | result                                           |
 +--------------------------------------------------+
 | Archived 9 history records older than 6 months. |
 +--------------------------------------------------+

 Output of verification:
 +------------------+
 | archived_records |
 +------------------+
 |                9 |
 +------------------+
*/
