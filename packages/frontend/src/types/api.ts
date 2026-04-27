export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface ApiMessageResponse {
  success: boolean;
  message: string;
}

export interface ApiHealth {
  status: string;
  message: string;
  database: string;
}

export interface Product {
  id: number;
  name: string;
  value_clp: string;
  value_arg: string;
  sale_price: string;
  profit: string;
  observation: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductPayload {
  name: string;
  value_clp: number;
  sale_price: number;
  observation?: string | null;
}

export interface ExchangeRates {
  id: number;
  dollar_clp: string | null;
  dollar_arg: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExchangeRatesPayload {
  dollar_clp: number;
  dollar_arg: number;
}

export interface Customer {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  tax_id: string | null;
  company_name: string | null;
  notes: string | null;
  is_active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerPayload {
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  tax_id?: string | null;
  company_name?: string | null;
  notes?: string | null;
  is_active?: boolean;
}

export interface QuotationItem {
  id: number;
  quotation_id: number;
  product_id: number;
  quantity: number;
  unit_price: string;
  line_total: string | null;
  discount_percent: string;
  notes: string | null;
  Product?: Product;
}

export interface QuotationItemPayload {
  product_id: number;
  quantity: number;
  unit_price?: number;
  discount_percent?: number;
  notes?: string | null;
}

export interface Quotation {
  id: number;
  quotation_number: string;
  customer_id: number;
  total_amount_clp: string | null;
  total_amount_arg: string | null;
  total_amount_sale: string | null;
  discount_percent: string;
  discount_amount: string | null;
  tax_amount: string | null;
  final_amount: string | null;
  status: string;
  notes: string | null;
  validity_days: number;
  valid_until: string | null;
  sent_at: string | null;
  accepted_at: string | null;
  createdAt: string;
  updatedAt: string;
  Customer?: Customer;
  QuotationItems?: QuotationItem[];
}

export interface QuotationPayload {
  customer_id: number;
  validity_days?: number;
  notes?: string | null;
  discount_percent?: number;
  tax_amount?: number;
  items: QuotationItemPayload[];
}

export interface Sale {
  id: number;
  sale_number: string;
  product_id: number;
  customer_id: number | null;
  quantity: number;
  price: string;
  total_amount: string;
  deposit_amount: string;
  deposit_paid: boolean;
  deposit_paid_date: string | null;
  cost: string | null;
  profit: string | null;
  profit_percentage: string | null;
  sales_channel: string | null;
  delivery_status: string;
  delivery_date: string | null;
  delivery_notes: string | null;
  store_location: string | null;
  comments: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  Product?: Product;
  Customer?: Customer;
}

export interface SalePayload {
  product_id: number;
  customer_id?: number | null;
  quantity: number;
  price: number;
  deposit_amount?: number;
  deposit_paid?: boolean;
  cost?: number | null;
  sales_channel?: string | null;
  delivery_status?: string;
  delivery_date?: string | null;
  delivery_notes?: string | null;
  store_location?: string | null;
  comments?: string | null;
  status?: string;
}

export interface DashboardStats {
  totalSales: number;
  totalRevenue: number;
  totalProfit: number;
  averageSaleValue: number;
  pendingDeposits: number;
  depositedAmount: number;
  byChannel: Record<string, number>;
}

export interface RevenueTrendPoint {
  date: string;
  revenue: number;
  profit: number;
  salesCount: number;
}

export interface ChannelBreakdown {
  count: number;
  revenue: number;
  profit: number;
}
