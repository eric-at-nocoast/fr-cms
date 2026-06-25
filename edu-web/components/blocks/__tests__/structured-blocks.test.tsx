import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BlockRenderer } from '../BlockRenderer';
import type { Block } from '../../../lib/types';

describe('structured blocks', () => {
  it('renders an accordion item label', () => {
    const blocks: Block[] = [
      {
        __component: 'blocks.accordion',
        heading: 'Federal Crop Insurance',
        items: [{ label: 'Government-Backed', body: [] }],
      },
    ];
    render(<BlockRenderer blocks={blocks} showVendorPromo={false} />);
    expect(screen.getByText('Government-Backed')).toBeInTheDocument();
  });

  it('renders comparison rows in a table', () => {
    const blocks: Block[] = [
      {
        __component: 'blocks.comparison',
        heading: 'WFRP vs Micro Farm',
        columnALabel: 'WFRP',
        columnBLabel: 'Micro Farm',
        rows: [{ label: 'Revenue Limit', valueA: '$17M', valueB: '$350k' }],
      },
    ];
    render(<BlockRenderer blocks={blocks} showVendorPromo={false} />);
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('$17M')).toBeInTheDocument();
  });

  it('renders card-grid items and a callout button', () => {
    const blocks: Block[] = [
      {
        __component: 'blocks.card-grid',
        items: [{ title: 'ELAP 101', linkLabel: 'Learn', linkUrl: '/x' }],
      },
      {
        __component: 'blocks.callout-cta',
        heading: 'Find an Agent',
        buttonLabel: 'Find',
        buttonUrl: 'https://example.gov',
      },
    ];
    render(<BlockRenderer blocks={blocks} showVendorPromo={false} />);
    expect(screen.getByText('ELAP 101')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Find' })).toHaveAttribute(
      'href',
      'https://example.gov'
    );
  });

  it('renders steps with titles', () => {
    const blocks: Block[] = [
      {
        __component: 'blocks.steps',
        heading: 'How to Apply',
        items: [
          { title: 'Step One', stepNumber: 1 },
          { title: 'Step Two', stepNumber: 2 },
        ],
      },
    ];
    render(<BlockRenderer blocks={blocks} showVendorPromo={false} />);
    expect(screen.getByText('How to Apply')).toBeInTheDocument();
    expect(screen.getByText('Step One')).toBeInTheDocument();
    expect(screen.getByText('Step Two')).toBeInTheDocument();
  });

  it('renders section, image-text, and html-embed (no block falls through)', () => {
    const blocks: Block[] = [
      {
        __component: 'blocks.section',
        kicker: 'Overview',
        heading: 'Disaster Assistance',
        body: [{ type: 'paragraph', children: [{ type: 'text', text: 'What ELAP covers.' }] }],
        imagePosition: 'none',
      },
      {
        __component: 'blocks.image-text',
        content: [{ type: 'paragraph', children: [{ type: 'text', text: 'Pick your crops.' }] }],
        position: 'right',
      },
      {
        __component: 'blocks.html-embed',
        title: 'Checklist',
        src: 'https://docs.google.com/checklist',
        embedKind: 'checklist',
      },
    ];
    render(<BlockRenderer blocks={blocks} showVendorPromo={false} />);
    expect(screen.getByRole('heading', { name: 'Disaster Assistance' })).toBeInTheDocument();
    expect(screen.getByText('Pick your crops.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Checklist/i })).toBeInTheDocument();
  });
});
