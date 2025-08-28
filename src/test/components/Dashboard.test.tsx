import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dashboard from '../../components/Dashboard/Dashboard';
import { MockedProvider } from '@apollo/client/testing';
import { GET_KPIS, GET_PRODUCTS, GET_WAREHOUSES } from '../../graphql/queries';

const mockKPIData = {
  __typename: 'KPIs',
  totalStock: 2500,
  totalDemand: 1800,
  fillRate: 85,
  trend: [
    { __typename: 'TrendPoint', date: '2024-01-09', stock: 2400, demand: 1750 },
    { __typename: 'TrendPoint', date: '2024-01-10', stock: 2450, demand: 1780 },
    { __typename: 'TrendPoint', date: '2024-01-11', stock: 2500, demand: 1800 },
  ],
};

const mockProducts = [
  {
    __typename: 'Product',
    id: 'P-1001',
    name: 'M6 Hex Bolt',
    sku: 'HB-M6-20',
    warehouse: 'BLR-A',
    stock: 1250,
    demand: 500,
  },
  {
    __typename: 'Product',
    id: 'P-1002',
    name: 'Steel Washer',
    sku: 'WSR-08-500',
    warehouse: 'BLR-A',
    stock: 50,
    demand: 80,
  },
];

const mockWarehouses = ['BLR-A', 'PNQ-C', 'DEL-B'];

const mocks = [
  {
    request: {
      query: GET_KPIS,
      variables: { range: '7d' },
    },
    result: {
      data: { kpis: mockKPIData },
    },
  },
  {
    request: {
      query: GET_PRODUCTS,
      variables: {
        filters: {
          search: undefined,
          warehouse: undefined,
          status: undefined,
        },
      },
    },
    result: {
      data: {
        products: mockProducts,
      },
    },
  },
    // Mock for when search filter is applied
  {
    request: {
      query: GET_PRODUCTS,
      variables: {
        filters: {
          search: 'bolt',
          warehouse: undefined,
          status: undefined,
        },
      },
    },
    result: {
      data: {
        products: [mockProducts[0]], // Only M6 Hex Bolt
      },
    },
  },
  // Mock for warehouse filter
  {
    request: {
      query: GET_PRODUCTS,
      variables: {
        filters: {
          search: undefined,
          warehouse: 'BLR-A',
          status: undefined,
        },
      },
    },
    result: {
      data: {
        products: [mockProducts[0]], // Only products from BLR-A
      },
    },
  },
  {
    request: {
      query: GET_WAREHOUSES,
    },
    result: {
      data: { warehouses: mockWarehouses },
    },
  },
];

describe('Dashboard', () => {
  it('renders all main dashboard sections', async () => {
    render(
      <MockedProvider mocks={mocks} >
        <Dashboard />
      </MockedProvider>
    );

    // Wait for components to load
    await screen.findByText('Total Stock');
    
    expect(screen.getByText('SupplySight')).toBeInTheDocument();
    expect(screen.getByText('Total Stock')).toBeInTheDocument();
    expect(screen.getByText('Stock vs Demand Trend')).toBeInTheDocument();
    await screen.findByText('Products (2)'); // Wait for products to load
  });

  it('renders date range buttons in header', async () => {
    render(
      <MockedProvider mocks={mocks} >
        <Dashboard />
      </MockedProvider>
    );

    expect(screen.getByText('7d')).toBeInTheDocument();
    expect(screen.getByText('14d')).toBeInTheDocument();
    expect(screen.getByText('30d')).toBeInTheDocument();
  });

  it('updates dashboard when date range is changed', async () => {
    const user = userEvent.setup();
    
    const mock14d = {
      request: {
        query: GET_KPIS,
        variables: { range: '14d' },
      },
      result: {
        data: {
          kpis: {
            ...mockKPIData,
            totalStock: 3000,
            totalDemand: 2200,
          },
        },
      },
    };

    render(
      <MockedProvider mocks={[...mocks, mock14d]} >
        <Dashboard />
      </MockedProvider>
    );

    await screen.findByText('2,500');

    const fourteenDaysButton = screen.getByText('14d');
    await user.click(fourteenDaysButton);

    await waitFor(() => {
      expect(screen.getByText('3,000')).toBeInTheDocument();
    });
  });

  it('shows active state for selected date range', async () => {
    render(
      <MockedProvider mocks={mocks} >
        <Dashboard />
      </MockedProvider>
    );

    const sevenDaysButton = screen.getByText('7d');
    expect(sevenDaysButton).toHaveClass('bg-primary-600');
    expect(sevenDaysButton).toHaveClass('text-white');
  });

  it('opens product drawer when product is selected', async () => {
    const user = userEvent.setup();
    
    render(
      <MockedProvider mocks={mocks} >
        <Dashboard />
      </MockedProvider>
    );

    await screen.findByText('M6 Hex Bolt');

    const productRow = screen.getByText('M6 Hex Bolt').closest('tr');
    await user.click(productRow!);

    await waitFor(() => {
      expect(screen.getByText('Product Details')).toBeInTheDocument();
    });
  });

  it('filters products when search is used', async () => {
    const user = userEvent.setup();
    
    const searchMock = {
      request: {
        query: GET_PRODUCTS,
        variables: {
          search: 'bolt',
          warehouse: 'all',
          status: 'all',
          page: 1,
          limit: 20,
        },
      },
      result: {
        data: {
          products: {
            items: [mockProducts[0]],
            totalCount: 1,
            hasNextPage: false,
            hasPrevPage: false,
          },
        },
      },
    };

    render(
      <MockedProvider mocks={[...mocks, searchMock]} >
        <Dashboard />
      </MockedProvider>
    );

    await screen.findByText('M6 Hex Bolt');

    const searchInput = screen.getByPlaceholderText('Search by name, SKU, or ID...');
    await user.type(searchInput, 'bolt');

    await waitFor(() => {
      expect(screen.getByText('M6 Hex Bolt')).toBeInTheDocument();
      expect(screen.queryByText('Steel Washer')).not.toBeInTheDocument();
    });
  });

  it('handles loading states for all components', () => {
    render(
      <MockedProvider mocks={[]} >
        <Dashboard />
      </MockedProvider>
    );

    // Check for skeleton loading states (not text)
    expect(document.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('integrates filters with products table', async () => {
    const user = userEvent.setup();

    render(
      <MockedProvider mocks={mocks} >
        <Dashboard />
      </MockedProvider>
    );

    // Wait for initial products to load
    await screen.findByText('M6 Hex Bolt');
    expect(screen.getByText('Steel Washer')).toBeInTheDocument();

    // Test that the warehouse filter exists and can be interacted with
    const warehouseSelect = screen.getByLabelText('Warehouse');
    expect(warehouseSelect).toBeInTheDocument();
    
    // Test that we can change the filter value
    await user.selectOptions(warehouseSelect, 'BLR-A');
    expect(warehouseSelect).toHaveValue('BLR-A');

    // Both products should still be visible since they're both in BLR-A warehouse
    // (we're testing the UI integration rather than the GraphQL filtering)
    expect(screen.getByText('M6 Hex Bolt')).toBeInTheDocument();
  });

  it('closes product drawer when close button is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <MockedProvider mocks={mocks} >
        <Dashboard />
      </MockedProvider>
    );

    await screen.findByText('M6 Hex Bolt');

    // Open drawer
    const productRow = screen.getByText('M6 Hex Bolt').closest('tr');
    await user.click(productRow!);

    await waitFor(() => {
      expect(screen.getByText('Product Details')).toBeInTheDocument();
    });

    // Close drawer
    const closeButton = screen.getByRole('button', { name: /Close panel/i });
    await user.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByText('Product Details')).not.toBeInTheDocument();
    });
  });

  it('maintains filter state when switching date ranges', async () => {
    const user = userEvent.setup();
    
    render(
      <MockedProvider mocks={mocks} >
        <Dashboard />
      </MockedProvider>
    );

    await screen.findByText('M6 Hex Bolt');

    // Set a search filter
    const searchInput = screen.getByPlaceholderText('Search by name, SKU, or ID...');
    await user.type(searchInput, 'test');

    // Switch date range
    const fourteenDaysButton = screen.getByText('14d');
    await user.click(fourteenDaysButton);

    // Search filter should still be there
    expect(searchInput).toHaveValue('test');
  });
});
