// edu-web/components/blocks/__tests__/image-text-block.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ImageTextBlock } from '../ImageTextBlock';

describe('ImageTextBlock', () => {
  it('renders content and an image with alt', () => {
    render(
      <ImageTextBlock
        __component="blocks.image-text"
        content={[
          { type: 'paragraph', children: [{ type: 'text', text: 'Choosing your space.' }] },
        ]}
        image={{ url: 'https://x.test/p.png', width: 400, height: 300 }}
        imageAlt="Urban plot"
        position="right"
      />
    );
    expect(screen.getByText('Choosing your space.')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Urban plot' })).toBeInTheDocument();
  });

  it('renders content alone when no image', () => {
    render(
      <ImageTextBlock
        __component="blocks.image-text"
        content={[{ type: 'paragraph', children: [{ type: 'text', text: 'Text only.' }] }]}
        position="left"
      />
    );
    expect(screen.getByText('Text only.')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
