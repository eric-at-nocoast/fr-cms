import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SectionBlock } from '../SectionBlock';

describe('SectionBlock', () => {
  it('renders kicker, heading, and rich body', () => {
    render(
      <SectionBlock
        __component="blocks.section"
        kicker="Eligibility"
        heading="Who qualifies"
        body={[
          { type: 'paragraph', children: [{ type: 'text', text: 'Farmers in disaster areas.' }] },
        ]}
        imagePosition="none"
      />
    );
    expect(screen.getByText('Eligibility')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Who qualifies' })).toBeInTheDocument();
    expect(screen.getByText('Farmers in disaster areas.')).toBeInTheDocument();
  });

  it('renders an image with alt when imagePosition is set', () => {
    render(
      <SectionBlock
        __component="blocks.section"
        heading="With image"
        image={{ url: 'https://x.test/a.png', width: 400, height: 200 }}
        imageAlt="A field"
        imagePosition="right"
      />
    );
    expect(screen.getByRole('img', { name: 'A field' })).toBeInTheDocument();
  });

  it('renders a callout when calloutHeading/text present', () => {
    render(
      <SectionBlock
        __component="blocks.section"
        heading="H"
        calloutHeading="Note"
        calloutText="Apply by June 30."
        imagePosition="none"
      />
    );
    expect(screen.getByText('Note')).toBeInTheDocument();
    expect(screen.getByText('Apply by June 30.')).toBeInTheDocument();
  });
});
