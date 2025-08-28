import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Header from '../../components/Layout/Header';

describe('Header', () => {
  const mockOnDateRangeChange = vi.fn();

  beforeEach(() => {
    mockOnDateRangeChange.mockClear();
  });

  it('renders SupplySight title', () => {
    render(<Header dateRange="7d" onDateRangeChange={mockOnDateRangeChange} />);
    
    expect(screen.getByText('SupplySight')).toBeInTheDocument();
  });

  it('renders all date range buttons', () => {
    render(<Header dateRange="7d" onDateRangeChange={mockOnDateRangeChange} />);
    
    expect(screen.getByText('7d')).toBeInTheDocument();
    expect(screen.getByText('14d')).toBeInTheDocument();
    expect(screen.getByText('30d')).toBeInTheDocument();
  });

  it('highlights the active date range button', () => {
    render(<Header dateRange="14d" onDateRangeChange={mockOnDateRangeChange} />);
    
    const activeButton = screen.getByText('14d');
    const inactiveButton = screen.getByText('7d');
    
    expect(activeButton).toHaveClass('bg-primary-600', 'text-white');
    expect(inactiveButton).toHaveClass('bg-gray-100', 'text-gray-700');
  });

  it('calls onDateRangeChange when button is clicked', () => {
    render(<Header dateRange="7d" onDateRangeChange={mockOnDateRangeChange} />);
    
    const button14d = screen.getByText('14d');
    fireEvent.click(button14d);
    
    expect(mockOnDateRangeChange).toHaveBeenCalledWith('14d');
  });

  it('handles all date range changes correctly', () => {
    render(<Header dateRange="7d" onDateRangeChange={mockOnDateRangeChange} />);
    
    fireEvent.click(screen.getByText('7d'));
    expect(mockOnDateRangeChange).toHaveBeenCalledWith('7d');
    
    fireEvent.click(screen.getByText('14d'));
    expect(mockOnDateRangeChange).toHaveBeenCalledWith('14d');
    
    fireEvent.click(screen.getByText('30d'));
    expect(mockOnDateRangeChange).toHaveBeenCalledWith('30d');
  });
});
