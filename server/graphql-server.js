const { ApolloServer } = require('apollo-server-express');
const express = require('express');
const cors = require('cors');

const mockProducts = [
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

const typeDefs = `
  type Product {
    id: String!
    name: String!
    sku: String!
    warehouse: String!
    stock: Int!
    demand: Int!
  }

  type TrendData {
    date: String!
    stock: Int!
    demand: Int!
  }

  type KPIData {
    totalStock: Int!
    totalDemand: Int!
    fillRate: Int!
    trend: [TrendData!]!
  }

  input ProductFilters {
    search: String
    warehouse: String
    status: String
  }

  type Query {
    products(filters: ProductFilters): [Product!]!
    warehouses: [String!]!
    kpis(range: String!): KPIData!
  }

  type Mutation {
    updateDemand(productId: String!, demand: Int!): Product!
    transferStock(productId: String!, fromWarehouse: String!, toWarehouse: String!, quantity: Int!): Product!
  }
`;

const resolvers = {
  Query: {
    products: (_, { filters }) => {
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
      
      console.log('📡 GraphQL Query: products', { filters, resultCount: filtered.length });
      return filtered;
    },
    
    warehouses: () => {
      console.log('📡 GraphQL Query: warehouses');
      return ['BLR-A', 'PNQ-C', 'DEL-B'];
    },
    
    kpis: (_, { range }) => {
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
      
      console.log('📡 GraphQL Query: kpis', { range, totalStock, totalDemand, fillRate });
      return { totalStock, totalDemand, fillRate, trend };
    }
  },
  
  Mutation: {
    updateDemand: (_, { productId, demand }) => {
      console.log('📡 GraphQL Mutation: updateDemand', { productId, demand });
      const product = mockProducts.find(p => p.id === productId);
      if (product) {
        const oldDemand = product.demand;
        product.demand = demand;
        console.log('✅ updateDemand successful', { productId, oldDemand, newDemand: demand });
        return product;
      }
      console.error('❌ updateDemand failed - Product not found', { productId });
      throw new Error('Product not found');
    },
    
    transferStock: (_, { productId, fromWarehouse, toWarehouse, quantity }) => {
      console.log('📡 GraphQL Mutation: transferStock', { productId, fromWarehouse, toWarehouse, quantity });
      
      // Find product by ID first
      const productById = mockProducts.find(p => p.id === productId);
      console.log('🔍 Product lookup:', { 
        productId, 
        productFound: !!productById, 
        productWarehouse: productById?.warehouse,
        fromWarehouse,
        warehouseMatch: productById?.warehouse === fromWarehouse
      });
      
      const product = mockProducts.find(p => p.id === productId && p.warehouse === fromWarehouse);
      
      if (product && product.stock >= quantity) {
        const oldStock = product.stock;
        product.stock -= quantity;
        console.log('✅ transferStock successful', { productId, oldStock, newStock: product.stock });
        return product;
      }
      
      console.error('❌ transferStock failed', { 
        productId, 
        fromWarehouse, 
        toWarehouse,
        quantity,
        productFound: !!product,
        stockAvailable: product?.stock,
        stockSufficient: product ? product.stock >= quantity : false
      });
      throw new Error('Transfer failed');
    }
  }
};

const server = new ApolloServer({ 
  typeDefs, 
  resolvers,
  cors: {
    origin: 'http://localhost:3000',
    credentials: true,
  }
});

async function startServer() {
  await server.start();
  
  const app = express();
  app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
  }));
  
  server.applyMiddleware({ app, path: '/graphql' });
  
  const port = 4000;
  app.listen(port, () => {
    console.log(`🚀 GraphQL Server running at http://localhost:${port}${server.graphqlPath}`);
    console.log(`📊 GraphQL Playground available at http://localhost:${port}${server.graphqlPath}`);
  });
}

startServer().catch(error => {
  console.error('Error starting server:', error);
});
