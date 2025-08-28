export interface Product {
  id: string;
  name: string;
  sku: string;
  warehouse: string;
  stock: number;
  demand: number;
}

export type ProductStatus = 'healthy' | 'low' | 'critical';

export interface KPIData {
  totalStock: number;
  totalDemand: number;
  fillRate: number;
  trend: TrendData[];
}

export interface TrendData {
  date: string;
  stock: number;
  demand: number;
}

export interface Filters {
  search: string;
  warehouse: string;
  status: string;
  dateRange: '7d' | '14d' | '30d';
}

export interface ProductFilters {
  search?: string;
  warehouse?: string;
  status?: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
}
