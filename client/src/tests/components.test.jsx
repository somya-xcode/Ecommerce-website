import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import Footer from '../components/Footer';

describe('Frontend Component Tests', () => {
  it('should render the Footer component with Aura Shop branding', () => {
    render(<Footer />);
    
    // Check that brand name is rendered
    const brandElement = screen.getAllByText(/Aura Shop/i);
    expect(brandElement.length).toBeGreaterThan(0);

    // Check that copyright footer message is present
    const copyrightElement = screen.getByText(/All rights reserved/i);
    expect(copyrightElement).toBeDefined();
  });
});
