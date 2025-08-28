import React, { useState, useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../graphql/queries';
import { Product, Filters } from '../../types';
import { getProductStatus, formatNumber } from '../../utils/helpers';
import StatusPill from '../UI/StatusPill';
import ErrorMessage from '../UI/ErrorMessage';
import { SortIcon, ChevronUpIcon, ChevronDownIcon } from '../icons';

interface ProductsTableProps {
  filters: Filters;
  onProductSelect: (product: Product) => void;
}

type SortField = 'name' | 'sku' | 'warehouse' | 'stock' | 'demand' | 'status';
type SortDirection = 'asc' | 'desc';

const ProductsTable: React.FC<ProductsTableProps> = ({ filters, onProductSelect }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const itemsPerPage = 10;

  const { data, loading, error, refetch } = useQuery<{ products: Product[] }>(GET_PRODUCTS, {
    variables: {
      filters: {
        search: filters.search || undefined,
        warehouse: filters.warehouse !== 'all' ? filters.warehouse : undefined,
        status: filters.status !== 'all' ? filters.status : undefined,
      },
    },
  });

  const products = data?.products || [];

  // Sorting logic - moved before early returns
  const sortedProducts = useMemo(() => {
    const sorted = [...products].sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortField) {
        case 'name': {
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        }
        case 'sku': {
          aValue = a.sku.toLowerCase();
          bValue = b.sku.toLowerCase();
          break;
        }
        case 'warehouse': {
          aValue = a.warehouse.toLowerCase();
          bValue = b.warehouse.toLowerCase();
          break;
        }
        case 'stock': {
          aValue = a.stock;
          bValue = b.stock;
          break;
        }
        case 'demand': {
          aValue = a.demand;
          bValue = b.demand;
          break;
        }
        case 'status': {
          // Sort by status priority: critical -> low -> healthy
          const statusOrder = { critical: 0, low: 1, healthy: 2 };
          aValue = statusOrder[getProductStatus(a)];
          bValue = statusOrder[getProductStatus(b)];
          break;
        }
        default:
          return 0;
      }

      if (aValue < bValue) {
        return sortDirection === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return sorted;
  }, [products, sortField, sortDirection]);

  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = sortedProducts.slice(startIndex, startIndex + itemsPerPage);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1); // Reset to first page when sorting
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <SortIcon className="w-3 h-3 ml-1 text-gray-400" />;
    }

    return sortDirection === 'asc' ? (
      <ChevronUpIcon className="w-3 h-3 ml-1 text-blue-600" />
    ) : (
      <ChevronDownIcon className="w-3 h-3 ml-1 text-blue-600" />
    );
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-4 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Products</h3>
        </div>
        <div className="p-6">
          <ErrorMessage
            title="Product Data Unavailable"
            message="We're unable to load the product inventory. Please ensure you're connected to the internet and try again."
            onRetry={() => refetch()}
          />
        </div>
      </div>
    );
  }

  const handleRowClick = (product: Product) => {
    onProductSelect(product);
  };

  const getRowClassName = (product: Product) => {
    const status = getProductStatus(product);
    const baseClasses = 'cursor-pointer hover:bg-gray-50 transition-colors';
    
    if (status === 'critical') {
      return `${baseClasses} bg-red-50 hover:bg-red-100`;
    }
    
    return baseClasses;
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">
          Products ({sortedProducts.length})
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center">
                  Product
                  {getSortIcon('name')}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                onClick={() => handleSort('sku')}
              >
                <div className="flex items-center">
                  SKU
                  {getSortIcon('sku')}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                onClick={() => handleSort('warehouse')}
              >
                <div className="flex items-center">
                  Warehouse
                  {getSortIcon('warehouse')}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                onClick={() => handleSort('stock')}
              >
                <div className="flex items-center">
                  Stock
                  {getSortIcon('stock')}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                onClick={() => handleSort('demand')}
              >
                <div className="flex items-center">
                  Demand
                  {getSortIcon('demand')}
                </div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center">
                  Status
                  {getSortIcon('status')}
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedProducts.map((product) => (
              <tr
                key={product.id}
                onClick={() => handleRowClick(product)}
                className={getRowClassName(product)}
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {product.name}
                    </div>
                    <div className="text-sm text-gray-500">{product.id}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {product.sku}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {product.warehouse}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatNumber(product.stock)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatNumber(product.demand)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusPill status={getProductStatus(product)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-6 py-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, sortedProducts.length)} of{' '}
              {sortedProducts.length} results
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="px-3 py-1 text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsTable;
