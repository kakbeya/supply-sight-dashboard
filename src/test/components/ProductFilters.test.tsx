import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ProductFilters from '../../components/Products/ProductFilters';
import { MockedProvider } from '@apollo/client/testing';
import { GET_WAREHOUSES } from '../../graphql/queries';

const mockWarehouses = ['BLR-A', 'PNQ-C', 'DEL-B'];

const warehousesMock = {
  request: {
    query: GET_WAREHOUSES,
  },
  result: {
    data: {
      warehouses: mockWarehouses,
      __typename: 'Query',
    },
  },
};

describe('ProductFilters', () => {
  const mockFilters = {
    search: '',
    warehouse: 'all',
    status: 'all',
    dateRange: '7d' as const,
  };

  const mockOnFiltersChange = vi.fn();

  beforeEach(() => {
    mockOnFiltersChange.mockClear();
  });

  it('renders all filter controls', async () => {
    render(
      <MockedProvider mocks={[warehousesMock]}>
        <ProductFilters filters={mockFilters} onFiltersChange={mockOnFiltersChange} />
      </MockedProvider>
    );

    expect(screen.getByLabelText('Search')).toBeInTheDocument();
    expect(screen.getByLabelText('Warehouse')).toBeInTheDocument();
    expect(screen.getByLabelText('Status')).toBeInTheDocument();
  });

  it('calls onFiltersChange when search input changes', async () => {
    render(
      <MockedProvider mocks={[warehousesMock]}>
        <ProductFilters filters={mockFilters} onFiltersChange={mockOnFiltersChange} />
      </MockedProvider>
    );

    const searchInput = screen.getByLabelText('Search');
    fireEvent.change(searchInput, { target: { value: 'bolt' } });

    expect(mockOnFiltersChange).toHaveBeenCalledWith({
      ...mockFilters,
      search: 'bolt',
    });
  });

  it('calls onFiltersChange when status selection changes', async () => {
    render(
      <MockedProvider mocks={[warehousesMock]}>
        <ProductFilters filters={mockFilters} onFiltersChange={mockOnFiltersChange} />
      </MockedProvider>
    );

    const statusSelect = screen.getByLabelText('Status');
    fireEvent.change(statusSelect, { target: { value: 'healthy' } });

    expect(mockOnFiltersChange).toHaveBeenCalledWith({
      ...mockFilters,
      status: 'healthy',
    });
  });

  it('calls onFiltersChange when warehouse selection changes', async () => {
    render(
      <MockedProvider mocks={[warehousesMock]}>
        <ProductFilters filters={mockFilters} onFiltersChange={mockOnFiltersChange} />
      </MockedProvider>
    );

    // Wait for warehouses to load
    await waitFor(() => {
      expect(screen.getByText('BLR-A')).toBeInTheDocument();
    });

    const warehouseSelect = screen.getByLabelText('Warehouse');
    fireEvent.change(warehouseSelect, { target: { value: 'BLR-A' } });

    expect(mockOnFiltersChange).toHaveBeenCalledWith({
      ...mockFilters,
      warehouse: 'BLR-A',
    });
  });

  it('displays current filter values', async () => {
    const filtersWithValues = {
      search: 'test search',
      warehouse: 'BLR-A',
      status: 'healthy',
      dateRange: '7d' as const,
    };

    render(
      <MockedProvider mocks={[warehousesMock]}>
        <ProductFilters filters={filtersWithValues} onFiltersChange={mockOnFiltersChange} />
      </MockedProvider>
    );

    expect(screen.getByDisplayValue('test search')).toBeInTheDocument();
    
    // Check status select value
    const statusSelect = screen.getByLabelText('Status') as HTMLSelectElement;
    expect(statusSelect.value).toBe('healthy');

    // For warehouse, we need to wait for the options to load and check value attribute
    await waitFor(() => {
      const warehouseSelect = screen.getByLabelText('Warehouse') as HTMLSelectElement;
      expect(warehouseSelect.value).toBe('BLR-A');
    });
  });

  it('shows warehouse options when data loads', async () => {
    render(
      <MockedProvider mocks={[warehousesMock]}>
        <ProductFilters filters={mockFilters} onFiltersChange={mockOnFiltersChange} />
      </MockedProvider>
    );

    // Wait for warehouses to load and check that options are rendered
    await waitFor(() => {
      expect(screen.getByText('BLR-A')).toBeInTheDocument();
      expect(screen.getByText('PNQ-C')).toBeInTheDocument();
      expect(screen.getByText('DEL-B')).toBeInTheDocument();
    });
  });
});
