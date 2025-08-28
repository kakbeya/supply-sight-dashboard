import React from 'react';
import { useQuery } from '@apollo/client';
import { GET_KPIS } from '../../graphql/queries';
import { KPIData } from '../../types';
import ErrorMessage from '../UI/ErrorMessage';

interface KPICardsProps {
  dateRange: '7d' | '14d' | '30d';
}

const KPICards: React.FC<KPICardsProps> = ({ dateRange }) => {
  const { data, loading, error, refetch } = useQuery<{ kpis: KPIData }>(GET_KPIS, {
    variables: { range: dateRange },
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <ErrorMessage
        title="Unable to Load KPI Data"
        message="We're having trouble connecting to our servers. Please check your internet connection and try again."
        onRetry={() => refetch()}
      />
    );
  }

  const kpis = data?.kpis;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-500 mb-2">Total Stock</h3>
        <p className="text-3xl font-bold text-gray-900">
          {kpis?.totalStock.toLocaleString()}
        </p>
      </div>
      
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-500 mb-2">Total Demand</h3>
        <p className="text-3xl font-bold text-gray-900">
          {kpis?.totalDemand.toLocaleString()}
        </p>
      </div>
      
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-500 mb-2">Fill Rate</h3>
        <p className="text-3xl font-bold text-gray-900">
          {kpis?.fillRate}%
        </p>
        <div className="mt-2">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${kpis?.fillRate}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KPICards;
