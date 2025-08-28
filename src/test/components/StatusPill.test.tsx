import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatusPill from '../../components/UI/StatusPill';

describe('StatusPill', () => {
  it('renders healthy status correctly', () => {
    render(<StatusPill status="healthy" />);
    
    const pill = screen.getByText('🟢 Healthy');
    expect(pill).toBeInTheDocument();
    expect(pill).toHaveClass('bg-success-50', 'text-success-700', 'border-success-200');
  });

  it('renders low status correctly', () => {
    render(<StatusPill status="low" />);
    
    const pill = screen.getByText('🟡 Low');
    expect(pill).toBeInTheDocument();
    expect(pill).toHaveClass('bg-warning-50', 'text-warning-700', 'border-warning-200');
  });

  it('renders critical status correctly', () => {
    render(<StatusPill status="critical" />);
    
    const pill = screen.getByText('🔴 Critical');
    expect(pill).toBeInTheDocument();
    expect(pill).toHaveClass('bg-danger-50', 'text-danger-700', 'border-danger-200');
  });

  it('has proper styling classes', () => {
    render(<StatusPill status="healthy" />);
    
    const pill = screen.getByText('🟢 Healthy');
    expect(pill).toHaveClass(
      'inline-flex',
      'items-center',
      'px-2.5',
      'py-0.5',
      'rounded-full',
      'text-xs',
      'font-medium',
      'border'
    );
  });

  it('renders unknown status correctly', () => {
    render(<StatusPill status={'unknown' as any} />);
    
    const pill = screen.getByText('? Unknown');
    expect(pill).toBeInTheDocument();
    expect(pill).toHaveClass('bg-gray-50', 'text-gray-700', 'border-gray-200');
  });
});
