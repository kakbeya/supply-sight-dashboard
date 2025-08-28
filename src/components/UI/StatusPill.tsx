import React from 'react';
import { ProductStatus } from '../../types';

interface StatusPillProps {
  status: ProductStatus;
}

const StatusPill: React.FC<StatusPillProps> = ({ status }) => {
  const getStatusConfig = (status: ProductStatus) => {
    switch (status) {
      case 'healthy':
        return {
          text: '🟢 Healthy',
          className: 'bg-success-50 text-success-700 border-success-200',
        };
      case 'low':
        return {
          text: '🟡 Low',
          className: 'bg-warning-50 text-warning-700 border-warning-200',
        };
      case 'critical':
        return {
          text: '🔴 Critical',
          className: 'bg-danger-50 text-danger-700 border-danger-200',
        };
      default:
        return {
          text: '? Unknown',
          className: 'bg-gray-50 text-gray-700 border-gray-200',
        };
    }
  };

  const { text, className } = getStatusConfig(status);

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${className}`}>
      {text}
    </span>
  );
};

export default StatusPill;
