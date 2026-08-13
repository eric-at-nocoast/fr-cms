import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BlockRenderer } from '../BlockRenderer';
import type { Block } from '../../../lib/types';

describe('BlockRenderer (text/media)', () => {
  it('renders rich text paragraphs', () => {
    const blocks: Block[] = [
      {
        __component: 'blocks.rich-text',
        content: [{ type: 'paragraph', children: [{ type: 'text', text: 'Hello FSA' }] }],
      },
    ];
    render(<BlockRenderer blocks={blocks} showVendorPromo={false} />);
    expect(screen.getByText('Hello FSA')).toBeInTheDocument();
  });

  it('renders an embed placeholder with its type', () => {
    const blocks: Block[] = [{ __component: 'blocks.embed', embedType: 'resource-finder' }];
    render(<BlockRenderer blocks={blocks} showVendorPromo={false} />);
    expect(screen.getByTestId('embed-placeholder')).toHaveTextContent('resource-finder');
  });

  it('renders a video iframe', () => {
    const blocks: Block[] = [
      { __component: 'blocks.video', videoUrl: 'https://youtube.com/embed/x', title: 'Lesson 1' },
    ];
    render(<BlockRenderer blocks={blocks} showVendorPromo={false} />);
    expect(screen.getByTitle('Lesson 1')).toBeInTheDocument();
  });
});
