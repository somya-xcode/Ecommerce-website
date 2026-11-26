import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Footer from '../components/Footer';
import Home from '../pages/Home';

describe('Frontend Component Tests', () => {
  it('should render the Footer component with Aura Shop branding', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );
    
    // Check that brand name is rendered
    const brandElement = screen.getAllByText(/Aura Shop/i);
    expect(brandElement.length).toBeGreaterThan(0);

    // Check that copyright footer message is present
    const copyrightElement = screen.getByText(/All rights reserved/i);
    expect(copyrightElement).toBeDefined();
  });

  it('shows a product-free landing page with category navigation', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Good finds for the way you live/i })).toBeDefined();
    expect(screen.getByRole('heading', { name: /Shop by category/i })).toBeDefined();
    expect(screen.getAllByRole('link', { name: /Fashion|Electronics|Mobiles|Laptops|Grocery/ }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('heading', { name: /Popular right now|Just added/ })).toBeNull();
  });
});
