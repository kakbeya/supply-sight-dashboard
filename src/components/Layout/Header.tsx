import React from 'react';

interface HeaderProps {
  dateRange: '7d' | '14d' | '30d';
  onDateRangeChange: (range: '7d' | '14d' | '30d') => void;
}

const Header: React.FC<HeaderProps> = ({ dateRange, onDateRangeChange }) => {
  const getButtonClassName = (range: '7d' | '14d' | '30d') => {
    const baseClasses = "px-3 py-1.5 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2";
    
    if (dateRange === range) {
      return `${baseClasses} bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500`;
    }
    
    return `${baseClasses} bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-500`;
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-gray-900">SupplySight</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <button 
              className={getButtonClassName('7d')}
              onClick={() => onDateRangeChange('7d')}
            >
              7d
            </button>
            <button 
              className={getButtonClassName('14d')}
              onClick={() => onDateRangeChange('14d')}
            >
              14d
            </button>
            <button 
              className={getButtonClassName('30d')}
              onClick={() => onDateRangeChange('30d')}
            >
              30d
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
