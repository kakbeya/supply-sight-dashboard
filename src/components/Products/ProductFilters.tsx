import React from 'react';
import { useQuery } from '@apollo/client';
import { GET_WAREHOUSES } from '../../graphql/queries';
import { Filters } from '../../types';
import ErrorMessage from '../UI/ErrorMessage';

interface ProductFiltersProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
}

const ProductFilters: React.FC<ProductFiltersProps> = ({ filters, onFiltersChange }) => {
  const { data: warehousesData, error: warehousesError, refetch: refetchWarehouses } = useQuery<{ warehouses: string[] }>(GET_WAREHOUSES);

  const handleFilterChange = (key: keyof Filters, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  if (warehousesError) {
    return (
      <div className="mb-6">
        <ErrorMessage
          title="Filter Options Unavailable"
          message="Unable to load warehouse filter options."
          onRetry={() => refetchWarehouses()}
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search Input */}
        <div>
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
            Search
          </label>
          <input
            type="text"
            id="search"
            placeholder="Search by name, SKU, or ID..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        {/* Warehouse Filter */}
        <div>
          <label htmlFor="warehouse" className="block text-sm font-medium text-gray-700 mb-1">
            Warehouse
          </label>
          <select
            id="warehouse"
            value={filters.warehouse}
            onChange={(e) => handleFilterChange('warehouse', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">All Warehouses</option>
            {warehousesData?.warehouses.map((warehouse) => (
              <option key={warehouse} value={warehouse}>
                {warehouse}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            id="status"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="healthy">🟢 Healthy</option>
            <option value="low">🟡 Low</option>
            <option value="critical">🔴 Critical</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default ProductFilters;
