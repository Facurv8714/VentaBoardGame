/**
 * Database Schema for Ventas Board Games
 * 
 * This file contains all SQL statements to initialize the PostgreSQL database.
 * Tables include: Products, Customers, Quotations, Sales, and Activity Logs.
 */

-- ============================================================================
-- PRODUCTS TABLE
-- Board games inventory management
-- ============================================================================
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  sku VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  supplier VARCHAR(255),
  cost_price DECIMAL(10, 2),
  
  -- Pricing for different markets
  price_clp DECIMAL(12, 2),
  price_arg DECIMAL(12, 2),
  price_sale DECIMAL(12, 2) NOT NULL,
  
  stock_quantity INT DEFAULT 0,
  reorder_level INT DEFAULT 10,
  is_active BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_active ON products(is_active);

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
-- Cotizaciones (price quotes) to customers
-- ============================================================================
CREATE TABLE IF NOT EXISTS quotations (
  id SERIAL PRIMARY KEY,
  quotation_number VARCHAR(50) UNIQUE NOT NULL,
  customer_id INT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  
  -- Multi-currency pricing
  total_amount_clp DECIMAL(12, 2),
  total_amount_arg DECIMAL(12, 2),
  total_amount_sale DECIMAL(12, 2),
  
  discount_percent DECIMAL(5, 2) DEFAULT 0,
  discount_amount DECIMAL(12, 2),
  tax_amount DECIMAL(12, 2),
  final_amount DECIMAL(12, 2),
  
  status VARCHAR(50) DEFAULT 'draft', -- draft, sent, accepted, rejected, expired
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
-- Track board game sales with all required fields
-- Fields: Juego, Nombre comprador, Seña, Precio, Seña pagada, Comentarios,
--         Canal de venta, Ganancias, Coordinación, Local
-- ============================================================================
CREATE TABLE IF NOT EXISTS sales (
  id SERIAL PRIMARY KEY,
  sale_number VARCHAR(50) UNIQUE NOT NULL,
  product_id INT NOT NULL REFERENCES products(id),
  customer_id INT REFERENCES customers(id) ON DELETE SET NULL,
  
  -- Core sale information
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  total_amount DECIMAL(12, 2) NOT NULL,
  
  -- Deposit tracking (Seña)
  deposit_amount DECIMAL(12, 2) DEFAULT 0,
  deposit_paid BOOLEAN DEFAULT FALSE,
  deposit_paid_date TIMESTAMP,
  
  -- Revenue tracking (Ganancias)
  cost DECIMAL(10, 2),
  profit DECIMAL(12, 2),
  profit_percentage DECIMAL(5, 2),
  
  -- Sales channel
  sales_channel VARCHAR(100), -- 'online', 'local', 'wholesale', 'retail', etc.
  
  -- Delivery coordination
  delivery_status VARCHAR(50) DEFAULT 'pending', -- pending, scheduled, delivered, cancelled
  delivery_date DATE,
  delivery_notes TEXT,
  
  -- Store information (optional)
  store_location VARCHAR(255),
  
  -- Additional notes
  comments TEXT,
  
  status VARCHAR(50) DEFAULT 'pending', -- pending, confirmed, delivered, cancelled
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
  entity_type VARCHAR(50), -- 'product', 'customer', 'quotation', 'sale'
  entity_id INT,
  action VARCHAR(50), -- 'create', 'update', 'delete'
  changes JSONB,
  description TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activity_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_created ON activity_logs(created_at);

-- ============================================================================
-- SEED DATA
-- ============================================================================

-- Sample products (board games)
INSERT INTO products (sku, name, description, category, price_clp, price_arg, price_sale, cost_price, stock_quantity, is_active)
VALUES 
  ('CATAN001', 'Catan', 'Classic resource management board game', 'Strategy', 35000, 4500, 8990, 3500, 25, TRUE),
  ('TICKET002', 'Ticket to Ride', 'Railway route building game', 'Adventure', 45000, 5500, 10990, 4500, 15, TRUE),
  ('WING003', 'Wingspan', 'Bird-themed card game', 'Nature', 55000, 6500, 12990, 5500, 10, TRUE),
  ('AZUL004', 'Azul', 'Tile placement game', 'Casual', 25000, 3000, 5990, 2000, 50, TRUE),
  ('SPLEND005', 'Splendor', 'Gem trading engine builder', 'Strategy', 30000, 3800, 7990, 2800, 20, TRUE);

-- Sample customers
INSERT INTO customers (name, email, phone, city, country, is_active)
VALUES 
  ('Juan García', 'juan@example.com', '+56912345678', 'Santiago', 'Chile', TRUE),
  ('María López', 'maria@example.com', '+56987654321', 'Valparaíso', 'Chile', TRUE),
  ('Carlos Rodríguez', 'carlos@example.com', NULL, 'Buenos Aires', 'Argentina', TRUE),
  ('Ana Martínez', 'ana@example.com', '+541123456789', 'CABA', 'Argentina', TRUE);
