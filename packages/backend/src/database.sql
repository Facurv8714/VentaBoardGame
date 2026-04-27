/**
 * Database Schema for Ventas Board Games
 *
 * This file contains all SQL statements to initialize the PostgreSQL database.
 * Tables include: Products, App Settings, Customers, Quotations, Sales, and Activity Logs.
 */

-- ============================================================================
-- PRODUCTS TABLE
-- Board games catalog with calculated pricing fields
-- ============================================================================
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  value_clp DECIMAL(12, 2) NOT NULL,
  value_arg DECIMAL(12, 2) NOT NULL,
  sale_price DECIMAL(12, 2) NOT NULL,
  profit DECIMAL(12, 2) NOT NULL,
  observation TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_name ON products(name);

-- ============================================================================
-- APP_SETTINGS TABLE
-- Global exchange rates for product calculations
-- ============================================================================
CREATE TABLE IF NOT EXISTS app_settings (
  id INT PRIMARY KEY,
  dollar_clp DECIMAL(12, 2),
  dollar_arg DECIMAL(12, 2),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO app_settings (id, dollar_clp, dollar_arg)
VALUES (1, NULL, NULL)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- CUSTOMERS TABLE
-- Customer/Buyer information
-- ============================================================================
CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  country VARCHAR(100),
  tax_id VARCHAR(50),
  company_name VARCHAR(255),
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_name ON customers(name);
CREATE INDEX idx_customers_active ON customers(is_active);

-- ============================================================================
-- QUOTATIONS TABLE
-- Price quotes to customers
-- ============================================================================
CREATE TABLE IF NOT EXISTS quotations (
  id SERIAL PRIMARY KEY,
  quotation_number VARCHAR(50) UNIQUE NOT NULL,
  customer_id INT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,

  total_amount_clp DECIMAL(12, 2),
  total_amount_arg DECIMAL(12, 2),
  total_amount_sale DECIMAL(12, 2),

  discount_percent DECIMAL(5, 2) DEFAULT 0,
  discount_amount DECIMAL(12, 2),
  tax_amount DECIMAL(12, 2),
  final_amount DECIMAL(12, 2),

  status VARCHAR(50) DEFAULT 'draft',
  notes TEXT,
  validity_days INT DEFAULT 30,
  valid_until DATE,
  sent_at TIMESTAMP,
  accepted_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_quotations_customer ON quotations(customer_id);
CREATE INDEX idx_quotations_status ON quotations(status);
CREATE INDEX idx_quotations_created ON quotations(created_at);
CREATE INDEX idx_quotations_number ON quotations(quotation_number);

-- ============================================================================
-- QUOTATION_ITEMS TABLE
-- Line items for each quotation
-- ============================================================================
CREATE TABLE IF NOT EXISTS quotation_items (
  id SERIAL PRIMARY KEY,
  quotation_id INT NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
  product_id INT NOT NULL REFERENCES products(id),

  quantity INT NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  line_total DECIMAL(12, 2),
  discount_percent DECIMAL(5, 2) DEFAULT 0,
  notes VARCHAR(500),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_quotation_items_quotation ON quotation_items(quotation_id);
CREATE INDEX idx_quotation_items_product ON quotation_items(product_id);

-- ============================================================================
-- SALES TABLE
-- Track board game sales and delivery coordination
-- ============================================================================
CREATE TABLE IF NOT EXISTS sales (
  id SERIAL PRIMARY KEY,
  sale_number VARCHAR(50) UNIQUE NOT NULL,
  product_id INT NOT NULL REFERENCES products(id),
  customer_id INT REFERENCES customers(id) ON DELETE SET NULL,

  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  total_amount DECIMAL(12, 2) NOT NULL,

  deposit_amount DECIMAL(12, 2) DEFAULT 0,
  deposit_paid BOOLEAN DEFAULT FALSE,
  deposit_paid_date TIMESTAMP,

  cost DECIMAL(10, 2),
  profit DECIMAL(12, 2),
  profit_percentage DECIMAL(5, 2),

  sales_channel VARCHAR(100),
  delivery_status VARCHAR(50) DEFAULT 'pending',
  delivery_date DATE,
  delivery_notes TEXT,
  store_location VARCHAR(255),
  comments TEXT,

  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sales_product ON sales(product_id);
CREATE INDEX idx_sales_customer ON sales(customer_id);
CREATE INDEX idx_sales_channel ON sales(sales_channel);
CREATE INDEX idx_sales_status ON sales(status);
CREATE INDEX idx_sales_created ON sales(created_at);
CREATE INDEX idx_sales_number ON sales(sale_number);

-- ============================================================================
-- ACTIVITY_LOG TABLE
-- Audit trail for all transactions
-- ============================================================================
CREATE TABLE IF NOT EXISTS activity_logs (
  id SERIAL PRIMARY KEY,
  entity_type VARCHAR(50),
  entity_id INT,
  action VARCHAR(50),
  changes JSONB,
  description TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activity_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_created ON activity_logs(created_at);

-- ============================================================================
-- SEED DATA
-- ============================================================================
-- Intentionally empty so the application can start with a clean database.
