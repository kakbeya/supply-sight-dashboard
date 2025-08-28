import React, { useState } from 'react';
import Header from '../Layout/Header';
import KPICards from './KPICards';
import LineChart from './LineChart';
import ProductsTable from '../Products/ProductsTable';
import ProductFilters from '../Products/ProductFilters';
import ProductDrawer from '../Products/ProductDrawer';
import { Filters, Product } from '../../types';

const Dashboard: React.FC = () => {
  const [filters, setFilters] = useState<Filters>({
    search: '',
    warehouse: 'all',
    status: 'all',
    dateRange: '7d',
  });
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product);
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
    setSelectedProduct(null);
  };

  const handleDateRangeChange = (range: '7d' | '14d' | '30d') => {
    setFilters(prev => ({
      ...prev,
      dateRange: range,
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        dateRange={filters.dateRange}
        onDateRangeChange={handleDateRangeChange}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPI Cards */}
        <div className="mb-8">
          <KPICards dateRange={filters.dateRange} />
        </div>

        {/* Line Chart */}
        <div className="mb-8">
          <LineChart dateRange={filters.dateRange} />
        </div>

        {/* Filters */}
        <div className="mb-6">
          <ProductFilters 
            filters={filters} 
            onFiltersChange={setFilters} 
          />
        </div>

        {/* Products Table */}
        <ProductsTable 
          filters={filters}
          onProductSelect={handleProductSelect}
        />
      </main>

      {/* Product Drawer */}
      <ProductDrawer 
        product={selectedProduct}
        isOpen={isDrawerOpen}
        onClose={handleDrawerClose}
      />
    </div>
  );
};

export default Dashboard;
