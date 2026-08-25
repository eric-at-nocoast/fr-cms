import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BlockRenderer } from '../BlockRenderer';
import type { Block } from '../../../lib/types';

const promo: Block[] = [
  { __component: 'blocks.promo', heading: 'Happy Farmers', socialProof: '20K+ Happy Farmers' },
];

describe('promo gate', () => {
  it('renders promo when showVendorPromo is true', () => {
    render(<BlockRenderer blocks={promo} showVendorPromo={true} />);
    expect(screen.getByText('20K+ Happy Farmers')).toBeInTheDocument();
  });

  it('does NOT render promo when showVendorPromo is false', () => {
    render(<BlockRenderer blocks={promo} showVendorPromo={false} />);
    expect(screen.queryByText('20K+ Happy Farmers')).not.toBeInTheDocument();
  });
});
