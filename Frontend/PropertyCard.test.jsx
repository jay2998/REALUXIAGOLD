import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import PropertyCard from '../PropertyCard';
import { expect, it, describe, vi } from 'vitest';

// Mock AuthContext to avoid provider errors
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    token: null,
  }),
}));

const mockProperty = {
  id: '123',
  title: 'Luxury Villa in DHA',
  price: 75000000,
  location: 'DHA Phase 6',
  city: 'Lahore',
  type: 'sale',
  category: 'House',
  beds: 4,
  baths: 5,
  size: '1 Kanal',
};

describe('PropertyCard Component', () => {
  it('renders property information correctly', () => {
    render(
      <BrowserRouter>
        <PropertyCard property={mockProperty} />
      </BrowserRouter>
    );

    expect(screen.getByText('Luxury Villa in DHA')).toBeInTheDocument();
    expect(screen.getByText('Rs. 7.50 Crore')).toBeInTheDocument();
    expect(screen.getByText(/DHA Phase 6, Lahore/)).toBeInTheDocument();
  });
});