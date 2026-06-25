import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SiteHeader } from '../SiteHeader';
import { Breadcrumbs } from '../Breadcrumbs';

describe('layout', () => {
  it('header shows the gov banner and site name', () => {
    render(<SiteHeader config={{ siteName: 'USDA FSA EDU Hub' }} />);
    expect(
      screen.getByText(/official website of the United States government/i)
    ).toBeInTheDocument();
    expect(screen.getByText('USDA FSA EDU Hub')).toBeInTheDocument();
  });

  it('breadcrumbs render the trail with links', () => {
    render(
      <Breadcrumbs
        trail={[
          { label: 'Home', href: '/' },
          { label: 'Crop Insurance', href: '/crop-insurance' },
          { label: 'Crop Insurance 101' },
        ]}
      />
    );
    expect(screen.getByRole('link', { name: 'Crop Insurance' })).toHaveAttribute(
      'href',
      '/crop-insurance'
    );
    expect(screen.getByText('Crop Insurance 101')).toBeInTheDocument();
  });
});
