import { describe, it, expect } from 'vitest';
import { getProductStatus, calculateFillRate } from '../utils/helpers';
import { Product } from '../types';

describe('Product Utils', () => {
  const mockProduct: Product = {
    id: 'P-1001',
    name: 'Test Product',
    sku: 'TEST-001',
    warehouse: 'TEST-A',
    stock: 100,
    demand: 80,
  };

  describe('getProductStatus', () => {
    it('should return healthy when stock > demand', () => {
      expect(getProductStatus(mockProduct)).toBe('healthy');
    });

    it('should return low when stock = demand', () => {
      const product = { ...mockProduct, stock: 80 };
      expect(getProductStatus(product)).toBe('low');
    });

    it('should return critical when stock < demand', () => {
      const product = { ...mockProduct, stock: 50 };
      expect(getProductStatus(product)).toBe('critical');
    });
  });

  describe('calculateFillRate', () => {
    it('should calculate fill rate correctly', () => {
      const products = [
        { ...mockProduct, stock: 100, demand: 80 }, // 80/80 = 100%
        { ...mockProduct, stock: 50, demand: 100 },  // 50/100 = 50%
      ];
      
      const fillRate = calculateFillRate(products);
      expect(fillRate).toBe(72); // (80 + 50) / (80 + 100) * 100 = 72.22... rounded to 72
    });

    it('should return 0 when no demand', () => {
      const products = [
        { ...mockProduct, stock: 100, demand: 0 },
      ];
      
      const fillRate = calculateFillRate(products);
      expect(fillRate).toBe(0);
    });
  });
});
