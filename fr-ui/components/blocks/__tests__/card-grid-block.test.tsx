import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CardGridBlock } from '../CardGridBlock';

describe('CardGridBlock', () => {
  it('renders a paired title + rich content card', () => {
    render(
      <CardGridBlock
        __component="blocks.card-grid"
        items={[
          {
            title: 'NRCS Assistance',
            content: [{ type: 'paragraph', children: [{ type: 'text', text: 'Technical help.' }] }],
          },
        ]}
      />
    );
    expect(screen.getByRole('heading', { name: 'NRCS Assistance' })).toBeInTheDocument();
    expect(screen.getByText('Technical help.')).toBeInTheDocument();
  });

  it('renders a title + link card', () => {
    render(
      <CardGridBlock
        __component="blocks.card-grid"
        items={[{ title: 'Apply', linkUrl: 'https://farmers.gov', linkLabel: 'Learn more' }]}
      />
    );
    expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute(
      'href',
      'https://farmers.gov'
    );
  });

  it('omits the heading element when title is absent (content-only card)', () => {
    render(
      <CardGridBlock
        __component="blocks.card-grid"
        items={[
          {
            content: [{ type: 'paragraph', children: [{ type: 'text', text: 'No title here.' }] }],
          },
        ]}
      />
    );
    expect(screen.getByText('No title here.')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });
});
