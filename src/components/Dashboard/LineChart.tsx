import React from 'react';
import { useQuery } from '@apollo/client';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { GET_KPIS } from '../../graphql/queries';
import { KPIData } from '../../types';
import ErrorMessage from '../UI/ErrorMessage';

interface LineChartProps {
  dateRange: '7d' | '14d' | '30d';
}

const LineChart: React.FC<LineChartProps> = ({ dateRange }) => {
  const { data, loading, error, refetch } = useQuery<{ kpis: KPIData }>(GET_KPIS, {
    variables: { range: dateRange },
  });

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
        <div className="h-64 bg-gray-100 rounded animate-pulse"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Stock vs Demand Trend</h3>
        <ErrorMessage
          title="Chart Data Unavailable"
          message="We couldn't load the trend data for this chart. This might be due to a temporary network issue."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const chartData = data?.kpis.trend?.map(item => ({
    ...item,
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  })) || [];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Stock vs Demand Trend</h3>
      <ResponsiveContainer width="100%" height={300}>
        <RechartsLineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="stock" 
            stroke="#3b82f6" 
            strokeWidth={2}
            name="Stock"
          />
          <Line 
            type="monotone" 
            dataKey="demand" 
            stroke="#ef4444" 
            strokeWidth={2}
            name="Demand"
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default LineChart;
