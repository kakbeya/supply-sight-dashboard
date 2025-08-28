import { InMemoryCache } from '@apollo/client';
import { Product } from '../types';

const mockProducts: Product[] = [
  { id: "P-1001", name: "12mm Hex Bolt", sku: "HEX-12-100", warehouse: "BLR-A", stock: 180, demand: 120 },
  { id: "P-1002", name: "Steel Washer", sku: "WSR-08-500", warehouse: "BLR-A", stock: 50, demand: 80 },
  { id: "P-1003", name: "M8 Nut", sku: "NUT-08-200", warehouse: "PNQ-C", stock: 80, demand: 80 },
  { id: "P-1004", name: "Bearing 608ZZ", sku: "BRG-608-50", warehouse: "DEL-B", stock: 24, demand: 120 },
  { id: "P-1005", name: "Steel Rod 10mm", sku: "ROD-10-300", warehouse: "BLR-A", stock: 200, demand: 150 },
  { id: "P-1006", name: "Copper Wire", sku: "CWR-12-1000", warehouse: "PNQ-C", stock: 500, demand: 600 },
  { id: "P-1007", name: "Plastic Tube", sku: "TUB-20-50", warehouse: "DEL-B", stock: 75, demand: 75 },
  { id: "P-1008", name: "Rubber Gasket", sku: "GSK-15-200", warehouse: "BLR-A", stock: 120, demand: 200 },
  { id: "P-1009", name: "Aluminum Sheet", sku: "ALU-20-100", warehouse: "PNQ-C", stock: 45, demand: 30 },
  { id: "P-1010", name: "Carbon Fiber", sku: "CFB-05-25", warehouse: "DEL-B", stock: 15, demand: 40 },
  { id: "P-1011", name: "Titanium Screw", sku: "TSC-08-50", warehouse: "BLR-A", stock: 90, demand: 90 },
  { id: "P-1012", name: "Brass Fitting", sku: "BFT-12-75", warehouse: "PNQ-C", stock: 160, demand: 100 }
];

export const mockResolvers = {
  Query: {
    products: (_: any, { filters }: any) => {
      let filtered = [...mockProducts];
      
      if (filters?.search) {
        const search = filters.search.toLowerCase();
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(search) ||
          p.sku.toLowerCase().includes(search) ||
          p.id.toLowerCase().includes(search)
        );
      }
      
      if (filters?.warehouse && filters.warehouse !== 'all') {
        filtered = filtered.filter(p => p.warehouse === filters.warehouse);
      }
      
      if (filters?.status && filters.status !== 'all') {
        filtered = filtered.filter(p => {
          const status = p.stock > p.demand ? 'healthy' : p.stock === p.demand ? 'low' : 'critical';
          return status === filters.status;
        });
      }
      
      return filtered;
    },
    
    warehouses: () => ['BLR-A', 'PNQ-C', 'DEL-B'],
    
    kpis: (_: any, { range }: any) => {
      const totalStock = mockProducts.reduce((sum, p) => sum + p.stock, 0);
      const totalDemand = mockProducts.reduce((sum, p) => sum + p.demand, 0);
      const fillRate = Math.round((mockProducts.reduce((sum, p) => sum + Math.min(p.stock, p.demand), 0) / totalDemand) * 100);
      
      // Generate mock trend data
      const days = range === '7d' ? 7 : range === '14d' ? 14 : 30;
      const trend = Array.from({ length: days }, (_, i) => ({
        date: new Date(Date.now() - (days - i - 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        stock: totalStock + Math.floor(Math.random() * 200 - 100),
        demand: totalDemand + Math.floor(Math.random() * 150 - 75)
      }));
      
      return { totalStock, totalDemand, fillRate, trend };
    }
  },
  
  Mutation: {
    updateDemand: (_: any, { productId, demand }: any) => {
      console.log('🔄 MUTATION: updateDemand called', { productId, demand });
      const product = mockProducts.find(p => p.id === productId);
      if (product) {
        const oldDemand = product.demand;
        product.demand = demand;
        console.log('✅ MUTATION: updateDemand successful', { 
          productId, 
          oldDemand, 
          newDemand: demand,
          product: { ...product }
        });
        return product;
      }
      console.error('❌ MUTATION: updateDemand failed - Product not found', { productId });
      throw new Error('Product not found');
    },
    
    transferStock: (_: any, { productId, fromWarehouse, toWarehouse, quantity }: any) => {
      console.log('🔄 MUTATION: transferStock called', { productId, fromWarehouse, toWarehouse, quantity });
      const product = mockProducts.find(p => p.id === productId && p.warehouse === fromWarehouse);
      if (product && product.stock >= quantity) {
        const oldStock = product.stock;
        product.stock -= quantity;
        console.log('✅ MUTATION: transferStock successful', { 
          productId, 
          fromWarehouse, 
          toWarehouse, 
          quantity,
          oldStock, 
          newStock: product.stock,
          product: { ...product }
        });
        return product;
      }
      console.error('❌ MUTATION: transferStock failed', { 
        productId, 
        fromWarehouse, 
        toWarehouse, 
        quantity,
        productFound: !!product,
        sufficientStock: product ? product.stock >= quantity : false
      });
      throw new Error('Transfer failed');
    }
  }
};

export const cache = new InMemoryCache();
