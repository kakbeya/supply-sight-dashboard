import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ProductsTable from '../../components/Products/ProductsTable';
import { MockedProvider } from '@apollo/client/testing';
import { GET_PRODUCTS } from '../../graphql/queries';

const mockProducts = [
  {
    id: 'P-1001',
    name: 'M6 Hex Bolt',
    sku: 'HB-M6-20',
    warehouse: 'BLR-A',
    stock: 1250,
    demand: 500,
    __typename: 'Product',
  },
  {
    id: 'P-1002',
    name: 'Industrial Gasket',
    sku: 'IG-150-NBR',
    warehouse: 'PNQ-C',
    stock: 280,
    demand: 200,
    __typename: 'Product',
  },
];

const productsMock = {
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
      __typename: 'Query',
    },
  },
};

describe('ProductsTable', () => {
  const mockFilters = {
    search: '',
    warehouse: 'all',
    status: 'all',
    dateRange: '7d' as const,
  };

  const mockOnProductSelect = vi.fn();

  beforeEach(() => {
    mockOnProductSelect.mockClear();
  });

  it('renders loading state initially', () => {
    render(
      <MockedProvider mocks={[]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    // Should show skeleton loading divs
    const skeletonElements = screen.getAllByRole('generic');
    expect(skeletonElements.length).toBeGreaterThan(0);
  });

  it('renders table headers', async () => {
    render(
      <MockedProvider mocks={[productsMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Product')).toBeInTheDocument();
      expect(screen.getByText('SKU')).toBeInTheDocument();
      expect(screen.getByText('Status')).toBeInTheDocument();
      expect(screen.getByText('Warehouse')).toBeInTheDocument();
      expect(screen.getByText('Stock')).toBeInTheDocument();
    });
  });

  it('displays products data', async () => {
    render(
      <MockedProvider mocks={[productsMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('M6 Hex Bolt')).toBeInTheDocument();
      expect(screen.getByText('HB-M6-20')).toBeInTheDocument();
      expect(screen.getByText('Industrial Gasket')).toBeInTheDocument();
      expect(screen.getByText('IG-150-NBR')).toBeInTheDocument();
    });
  });

  it('displays stock information correctly', async () => {
    render(
      <MockedProvider mocks={[productsMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('1,250')).toBeInTheDocument();
      expect(screen.getByText('280')).toBeInTheDocument();
    });
  });

  it('calls onProductSelect when row is clicked', async () => {
    render(
      <MockedProvider mocks={[productsMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      const firstRow = screen.getByText('M6 Hex Bolt').closest('tr');
      fireEvent.click(firstRow!);
    });

    expect(mockOnProductSelect).toHaveBeenCalledWith(mockProducts[0]);
  });

  it('handles search filter', async () => {
    const searchMock = {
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
          products: [mockProducts[0]],
        },
      },
    };

    const filtersWithSearch = {
      ...mockFilters,
      search: 'bolt',
    };

    render(
      <MockedProvider mocks={[searchMock]} >
        <ProductsTable filters={filtersWithSearch} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('M6 Hex Bolt')).toBeInTheDocument();
      expect(screen.queryByText('Industrial Gasket')).not.toBeInTheDocument();
    });
  });

  it('handles warehouse filter', async () => {
    const warehouseMock = {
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
          products: [mockProducts[0]],
        },
      },
    };

    const filtersWithWarehouse = {
      ...mockFilters,
      warehouse: 'BLR-A',
    };

    render(
      <MockedProvider mocks={[warehouseMock]} >
        <ProductsTable filters={filtersWithWarehouse} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('M6 Hex Bolt')).toBeInTheDocument();
      expect(screen.queryByText('Industrial Gasket')).not.toBeInTheDocument();
    });
  });

  it('handles error state', async () => {
    const errorMock = {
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
      error: new Error('Failed to fetch products'),
    };

    render(
      <MockedProvider mocks={[errorMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Product Data Unavailable')).toBeInTheDocument();
    });
  });

  it('displays product status correctly', async () => {
    render(
      <MockedProvider mocks={[productsMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      // M6 Hex Bolt has stock (1250) > demand (500) = healthy
      // Industrial Gasket has stock (280) > demand (200) = healthy  
      expect(screen.getAllByText('🟢 Healthy')).toHaveLength(2);
    });
  });

  it('handles pagination', async () => {
    // Create mock with many products to test pagination
    const manyProducts = Array.from({ length: 25 }, (_, i) => ({
      id: `P-${1000 + i}`,
      name: `Product ${i + 1}`,
      sku: `SKU-${i + 1}`,
      warehouse: 'BLR-A',
      stock: 100 + i,
      demand: 50 + i,
    }));

    const paginationMock = {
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
          products: manyProducts,
        },
      },
    };

    render(
      <MockedProvider mocks={[paginationMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Product 1')).toBeInTheDocument();
      expect(screen.getByText('Product 10')).toBeInTheDocument();
      // Should show pagination controls
      expect(screen.getByText('Previous')).toBeInTheDocument();
      expect(screen.getByText('Next')).toBeInTheDocument();
    });
  });

  it('handles error state correctly', async () => {
    const errorMock = {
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
      error: new Error('Failed to fetch products'),
    };

    render(
      <MockedProvider mocks={[errorMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Product Data Unavailable/)).toBeInTheDocument();
    });
  });

  it('calls onProductSelect when a row is clicked', async () => {
    render(
      <MockedProvider mocks={[productsMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('M6 Hex Bolt')).toBeInTheDocument();
    });

    const productRow = screen.getByText('M6 Hex Bolt').closest('tr');
    expect(productRow).toBeInTheDocument();
    
    fireEvent.click(productRow!);
    
    expect(mockOnProductSelect).toHaveBeenCalledWith(expect.objectContaining({
      id: 'P-1001',
      name: 'M6 Hex Bolt',
      sku: 'HB-M6-20',
    }));
  });

  it('handles pagination correctly', async () => {
    const manyProducts = Array.from({ length: 25 }, (_, i) => ({
      id: `P-${1000 + i}`,
      name: `Product ${i + 1}`,
      sku: `SKU-${i + 1}`,
      warehouse: 'BLR-A',
      stock: 100 + i,
      demand: 50 + i,
      __typename: 'Product',
    }));

    const paginationMock = {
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
          products: manyProducts,
        },
      },
    };

    render(
      <MockedProvider mocks={[paginationMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Product 1')).toBeInTheDocument();
      expect(screen.getByText('Product 10')).toBeInTheDocument();
      // Should show pagination controls
      expect(screen.getByText('Previous')).toBeInTheDocument();
      expect(screen.getByText('Next')).toBeInTheDocument();
    });

    // Test next page functionality
    const nextButton = screen.getByText('Next');
    fireEvent.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('Product 19')).toBeInTheDocument();
      expect(screen.getByText('Product 2')).toBeInTheDocument();
    });

    // Test previous page functionality
    const prevButton = screen.getByText('Previous');
    fireEvent.click(prevButton);

    await waitFor(() => {
      expect(screen.getByText('Product 1')).toBeInTheDocument();
      expect(screen.getByText('Product 10')).toBeInTheDocument();
    });
  });

  it('sorts products by name when name column header is clicked', async () => {
    render(
      <MockedProvider mocks={[productsMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('M6 Hex Bolt')).toBeInTheDocument();
    });

    // Click on name column header
    const nameHeader = screen.getByText('Product').closest('th');
    fireEvent.click(nameHeader!);

    // Products should be in reverse alphabetical order after clicking (desc)
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('M6 Hex Bolt'); // First product in descending order
    expect(rows[2]).toHaveTextContent('Industrial Gasket'); // Second product in descending order
  });

  it('sorts products by stock when stock column header is clicked', async () => {
    render(
      <MockedProvider mocks={[productsMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('M6 Hex Bolt')).toBeInTheDocument();
    });

    // Click on stock column header
    const stockHeader = screen.getByText('Stock').closest('th');
    fireEvent.click(stockHeader!);

    // Products should be sorted by stock ascending (280, 1250)
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('Industrial Gasket'); // Lower stock (280)
    expect(rows[2]).toHaveTextContent('M6 Hex Bolt'); // Higher stock (1250)
  });

  it('reverses sort direction when clicking the same column header twice', async () => {
    render(
      <MockedProvider mocks={[productsMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('M6 Hex Bolt')).toBeInTheDocument();
    });

    const stockHeader = screen.getByText('Stock').closest('th');
    
    // First click - ascending order
    fireEvent.click(stockHeader!);
    let rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('Industrial Gasket'); // Lower stock first

    // Second click - descending order
    fireEvent.click(stockHeader!);
    rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('M6 Hex Bolt'); // Higher stock first
  });

  it('displays sort indicators on column headers', async () => {
    render(
      <MockedProvider mocks={[productsMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('M6 Hex Bolt')).toBeInTheDocument();
    });

    // All headers should have sort icons
    const headers = ['Product', 'SKU', 'Warehouse', 'Stock', 'Demand', 'Status'];
    headers.forEach(header => {
      const headerElement = screen.getByText(header).closest('th');
      expect(headerElement).toBeInTheDocument();
      expect(headerElement).toHaveClass('cursor-pointer');
    });
  });

  it('resets to first page when sorting changes', async () => {
    const manyProducts = Array.from({ length: 25 }, (_, i) => ({
      id: `P-${1000 + i}`,
      name: `Product ${i + 1}`,
      sku: `SKU-${i + 1}`,
      warehouse: 'BLR-A',
      stock: 100 + i,
      demand: 50 + i,
      __typename: 'Product',
    }));

    const paginationSortMock = {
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
          products: manyProducts,
        },
      },
    };

    render(
      <MockedProvider mocks={[paginationSortMock]} >
        <ProductsTable filters={mockFilters} onProductSelect={mockOnProductSelect} />
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Product 1')).toBeInTheDocument();
    });

    // Go to page 2
    const nextButton = screen.getByText('Next');
    fireEvent.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText('Product 19')).toBeInTheDocument();
    });

    // Sort by a different column - should reset to page 1
    const stockHeader = screen.getByText('Stock').closest('th');
    fireEvent.click(stockHeader!);

    await waitFor(() => {
      expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    });
  });
});
