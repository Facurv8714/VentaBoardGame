import axios, { AxiosError } from 'axios';
import type {
  ApiHealth,
  ApiMessageResponse,
  ApiResponse,
  ChannelBreakdown,
  Customer,
  CustomerPayload,
  DashboardStats,
  ExchangeRates,
  ExchangeRatesPayload,
  Product,
  ProductPayload,
  Quotation,
  QuotationPayload,
  RevenueTrendPoint,
  Sale,
  SalePayload,
} from '../types/api';

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 10_000,
});

function unwrapData<T>(response: ApiResponse<T>): T {
  return response.data;
}

export async function fetchApiHealth() {
  const { data } = await api.get<ApiHealth>('/health');
  return data;
}

export async function fetchDashboardStats() {
  const { data } = await api.get<ApiResponse<DashboardStats>>('/dashboard/stats');
  return unwrapData(data);
}

export async function fetchRevenueTrend() {
  const { data } = await api.get<ApiResponse<RevenueTrendPoint[]>>('/dashboard/revenue-trend');
  return unwrapData(data);
}

export async function fetchSalesByChannel() {
  const { data } = await api.get<ApiResponse<Record<string, ChannelBreakdown>>>('/dashboard/sales-by-channel');
  return unwrapData(data);
}

export async function fetchProducts() {
  const { data } = await api.get<ApiResponse<Product[]>>('/products');
  return unwrapData(data);
}

export async function fetchExchangeRates() {
  const { data } = await api.get<ApiResponse<ExchangeRates>>('/settings/exchange-rates');
  return unwrapData(data);
}

export async function updateExchangeRates(payload: ExchangeRatesPayload) {
  const { data } = await api.put<ApiResponse<ExchangeRates>>('/settings/exchange-rates', payload);
  return unwrapData(data);
}

export async function createProduct(payload: ProductPayload) {
  const { data } = await api.post<ApiResponse<Product>>('/products', payload);
  return unwrapData(data);
}

export async function updateProduct(id: number, payload: Partial<ProductPayload>) {
  const { data } = await api.put<ApiResponse<Product>>(`/products/${id}`, payload);
  return unwrapData(data);
}

export async function deleteProduct(id: number) {
  const { data } = await api.delete<ApiMessageResponse>(`/products/${id}`);
  return data.message;
}

export async function fetchCustomers() {
  const { data } = await api.get<ApiResponse<Customer[]>>('/customers');
  return unwrapData(data);
}

export async function createCustomer(payload: CustomerPayload) {
  const { data } = await api.post<ApiResponse<Customer>>('/customers', payload);
  return unwrapData(data);
}

export async function updateCustomer(id: number, payload: Partial<CustomerPayload>) {
  const { data } = await api.put<ApiResponse<Customer>>(`/customers/${id}`, payload);
  return unwrapData(data);
}

export async function deleteCustomer(id: number) {
  const { data } = await api.delete<ApiMessageResponse>(`/customers/${id}`);
  return data.message;
}

export async function fetchQuotations() {
  const { data } = await api.get<ApiResponse<Quotation[]>>('/quotations');
  return unwrapData(data);
}

export async function createQuotation(payload: QuotationPayload) {
  const { data } = await api.post<ApiResponse<Quotation>>('/quotations', payload);
  return unwrapData(data);
}

export async function updateQuotation(id: number, payload: Partial<QuotationPayload> & { status?: string }) {
  const { data } = await api.put<ApiResponse<Quotation>>(`/quotations/${id}`, payload);
  return unwrapData(data);
}

export async function deleteQuotation(id: number) {
  const { data } = await api.delete<ApiMessageResponse>(`/quotations/${id}`);
  return data.message;
}

export async function sendQuotation(id: number) {
  const { data } = await api.post<ApiResponse<Quotation>>(`/quotations/${id}/send`);
  return unwrapData(data);
}

export async function fetchSales() {
  const { data } = await api.get<ApiResponse<Sale[]>>('/sales');
  return unwrapData(data);
}

export async function createSale(payload: SalePayload) {
  const { data } = await api.post<ApiResponse<Sale>>('/sales', payload);
  return unwrapData(data);
}

export async function updateSale(id: number, payload: Partial<SalePayload>) {
  const { data } = await api.put<ApiResponse<Sale>>(`/sales/${id}`, payload);
  return unwrapData(data);
}

export async function deleteSale(id: number) {
  const { data } = await api.delete<ApiMessageResponse>(`/sales/${id}`);
  return data.message;
}

export function getApiErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    return (
      error.response?.data?.error?.message
      ?? error.response?.data?.message
      ?? error.message
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Unknown error';
}
