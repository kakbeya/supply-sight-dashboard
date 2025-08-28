import { Product, ProductStatus } from '../types';

export const getProductStatus = (product: Product): ProductStatus => {
  if (product.stock > product.demand) return 'healthy';
  if (product.stock === product.demand) return 'low';
  return 'critical';
};

export const formatNumber = (value: number): string => {
  return value.toLocaleString();
};

export const calculateFillRate = (products: Product[]): number => {
  const totalDemand = products.reduce((sum, p) => sum + p.demand, 0);
  const totalFilled = products.reduce((sum, p) => sum + Math.min(p.stock, p.demand), 0);
  return totalDemand > 0 ? Math.round((totalFilled / totalDemand) * 100) : 0;
};
