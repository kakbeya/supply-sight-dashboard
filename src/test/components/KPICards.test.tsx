import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import KPICards from '../../components/Dashboard/KPICards';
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
      kpis: {
        ...mockKPIData,
        __typename: 'KPIData',
        trend: mockKPIData.trend.map(item => ({
          ...item,
          __typename: 'TrendData',
        })),
      },
      __typename: 'Query',
    },
  },
};

describe('KPICards', () => {
  it('renders loading state initially', () => {
    render(
      <MockedProvider mocks={[]}>
        <KPICards dateRange="7d" />
      </MockedProvider>
    );

    // Should show skeleton loading cards
    const skeletonCards = document.querySelectorAll('.animate-pulse');
    expect(skeletonCards).toHaveLength(3);
  });

  it('renders KPI data when loaded', async () => {
    render(
      <MockedProvider mocks={[kpisMock]}>
        <KPICards dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText('Total Stock');
    expect(screen.getByText('2,500')).toBeInTheDocument();
    expect(screen.getByText('Total Demand')).toBeInTheDocument();
    expect(screen.getByText('1,800')).toBeInTheDocument();
    expect(screen.getByText('Fill Rate')).toBeInTheDocument();
    expect(screen.getByText('85%')).toBeInTheDocument();
  });

  it('displays KPI card titles', async () => {
    render(
      <MockedProvider mocks={[kpisMock]} >
        <KPICards dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText('Total Stock');
    expect(screen.getByText('Total Stock')).toBeInTheDocument();
    expect(screen.getByText('Total Demand')).toBeInTheDocument();
    expect(screen.getByText('Fill Rate')).toBeInTheDocument();
  });

  it('formats large numbers correctly', async () => {
    const largeMock = {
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
            totalStock: 125000,
            totalDemand: 98500,
          },
        },
      },
    };

    render(
      <MockedProvider mocks={[largeMock]} >
        <KPICards dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText('Total Stock');
    expect(screen.getByText('125,000')).toBeInTheDocument();
    expect(screen.getByText('98,500')).toBeInTheDocument();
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
        <KPICards dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText(/Unable to Load KPI Data/);
    expect(screen.getByText(/Unable to Load KPI Data/)).toBeInTheDocument();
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
            totalStock: 3000,
            totalDemand: 2200,
            fillRate: 90,
          },
        },
      },
    };

    const { rerender } = render(
      <MockedProvider mocks={[kpisMock, mock14d]} >
        <KPICards dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText('2,500');

    rerender(
      <MockedProvider mocks={[kpisMock, mock14d]} >
        <KPICards dateRange="14d" />
      </MockedProvider>
    );

    await screen.findByText('3,000');
    expect(screen.getByText('2,200')).toBeInTheDocument();
    expect(screen.getByText('90%')).toBeInTheDocument();
  });

  it('displays percentage symbol for fill rate', async () => {
    render(
      <MockedProvider mocks={[kpisMock]} >
        <KPICards dateRange="7d" />
      </MockedProvider>
    );

    await screen.findByText('85%');
    expect(screen.getByText('85%')).toBeInTheDocument();
  });
});
