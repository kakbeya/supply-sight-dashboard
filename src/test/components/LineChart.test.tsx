import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import LineChart from '../../components/Dashboard/LineChart';
import { MockedProvider } from '@apollo/client/testing';
import { GET_KPIS } from '../../graphql/queries';

const mockKPIData = {
  totalStock: 2500,
  totalDemand: 1800,
  fillRate: 85,
  trend: [
    { date: '2024-01-09', stock: 2400, demand: 1750 },
    { date: '2024-01-10', stock: 2450, demand: 1780 },
    { date: '2024-01-11', stock: 2500, demand: 1800 },
    { date: '2024-01-12', stock: 2480, demand: 1820 },
    { date: '2024-01-13', stock: 2520, demand: 1840 },
    { date: '2024-01-14', stock: 2490, demand: 1860 },
    { date: '2024-01-15', stock: 2510, demand: 1880 },
  ],
};

const kpisMock = {
  request: {
    query: GET_KPIS,
    variables: {
      range: '7d',
    },
  },
  result: {
    data: {
      kpis: mockKPIData,
    },
  },
};

describe('LineChart', () => {
  it('renders loading state initially', () => {
    render(
      <MockedProvider mocks={[]} >
        <LineChart dateRange="7d" />
      </MockedProvider>
    );

    // Check for loading skeleton - the component shows a skeleton loader instead of text
    const skeleton = document.querySelector('.animate-pulse');
    expect(skeleton).toBeInTheDocument();
  });

  it('renders chart title when data is loaded', async () => {
    render(
      <MockedProvider mocks={[kpisMock]} >
        <LineChart dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText('Stock vs Demand Trend');
    expect(screen.getByText('Stock vs Demand Trend')).toBeInTheDocument();
  });

  it('renders chart with data', async () => {
    render(
      <MockedProvider mocks={[kpisMock]} >
        <LineChart dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText('Stock vs Demand Trend');
    
    // Check if the chart container is rendered using a more specific query
    const chartSvg = document.querySelector('.recharts-surface');
    expect(chartSvg).toBeInTheDocument();
  });

  it('handles error state', async () => {
    const mocks = [
      {
        request: {
          query: GET_KPIS,
          variables: { range: '7d' },
        },
        error: new Error('Failed to fetch'),
      },
    ];

    render(
      <MockedProvider mocks={mocks} addTypename={false}>
        <LineChart dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText(/Chart Data Unavailable/);
    expect(screen.getByText(/Chart Data Unavailable/)).toBeInTheDocument();
  });

  it('updates when dateRange prop changes', async () => {
    const mock14d = {
      request: {
        query: GET_KPIS,
        variables: {
          range: '14d',
        },
      },
      result: {
        data: {
          kpis: {
            ...mockKPIData,
            trend: [
              ...mockKPIData.trend,
              { date: '2024-01-16', stock: 2530, demand: 1900 },
              { date: '2024-01-17', stock: 2540, demand: 1920 },
            ],
          },
        },
      },
    };

    const { rerender } = render(
      <MockedProvider mocks={[kpisMock, mock14d]} >
        <LineChart dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText('Stock vs Demand Trend');

    rerender(
      <MockedProvider mocks={[kpisMock, mock14d]} >
        <LineChart dateRange="14d" />
      </MockedProvider>
    );

    await screen.findByText('Stock vs Demand Trend');
    // Chart should re-render with new data
    expect(screen.getByText('Stock vs Demand Trend')).toBeInTheDocument();
  });

  it('handles empty trend data', async () => {
    const emptyDataMock = {
      request: {
        query: GET_KPIS,
        variables: {
          range: '7d',
        },
      },
      result: {
        data: {
          kpis: {
            ...mockKPIData,
            trend: [],
          },
        },
      },
    };

    render(
      <MockedProvider mocks={[emptyDataMock]} >
        <LineChart dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText('Stock vs Demand Trend');
    expect(screen.getByText('Stock vs Demand Trend')).toBeInTheDocument();
  });

  it('renders chart with correct accessibility attributes', async () => {
    render(
      <MockedProvider mocks={[kpisMock]} >
        <LineChart dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText('Stock vs Demand Trend');
    
    // Check that the chart SVG is rendered
    const chartSvg = document.querySelector('.recharts-surface');
    expect(chartSvg).toBeInTheDocument();
    
    // Check for legend items
    expect(screen.getByText('Stock')).toBeInTheDocument();
    expect(screen.getByText('Demand')).toBeInTheDocument();
  });

  it('handles null trend data', async () => {
    const nullTrendMock = {
      request: {
        query: GET_KPIS,
        variables: {
          range: '7d',
        },
      },
      result: {
        data: {
          kpis: {
            ...mockKPIData,
            trend: null,
          },
        },
      },
    };

    render(
      <MockedProvider mocks={[nullTrendMock]} >
        <LineChart dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText('Stock vs Demand Trend');
    expect(screen.getByText('Stock vs Demand Trend')).toBeInTheDocument();
    
    // Chart should render with empty data when trend is null
    const chartSvg = document.querySelector('.recharts-surface');
    expect(chartSvg).toBeInTheDocument();
  });
});
