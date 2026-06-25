// edu-web/components/blocks/__tests__/embed-blocks.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HtmlEmbedBlock } from '../HtmlEmbedBlock';
import { EmbedBlock } from '../EmbedBlock';

describe('HtmlEmbedBlock', () => {
  it('renders an external src as an accessible link', () => {
    render(
      <HtmlEmbedBlock
        __component="blocks.html-embed"
        title="Disaster Slideshow"
        src="https://docs.google.com/presentation/abc"
        embedKind="slideshow"
      />
    );
    const link = screen.getByRole('link', { name: /Disaster Slideshow/i });
    expect(link).toHaveAttribute('href', 'https://docs.google.com/presentation/abc');
  });

  it('inlines sanitized svg', () => {
    const { container } = render(
      <HtmlEmbedBlock
        __component="blocks.html-embed"
        embedKind="svg"
        html='<svg onload="x()"><circle r="5"/></svg>'
      />
    );
    expect(container.querySelector('svg')).toBeTruthy();
    expect(container.innerHTML).not.toContain('onload');
  });

  it('renders a placeholder when empty', () => {
    render(<HtmlEmbedBlock __component="blocks.html-embed" title="Nope" />);
    expect(screen.getByTestId('embed-placeholder')).toBeInTheDocument();
  });
});

describe('EmbedBlock', () => {
  it('renders an allowed src as a link', () => {
    render(
      <EmbedBlock
        __component="blocks.embed"
        embedType="iframe"
        src="https://farmers.gov/tool"
        title="Eligibility Tool"
      />
    );
    expect(screen.getByRole('link', { name: /Eligibility Tool/i })).toHaveAttribute(
      'href',
      'https://farmers.gov/tool'
    );
  });

  it('renders a placeholder when there is no src', () => {
    render(<EmbedBlock __component="blocks.embed" embedType="resource-finder" />);
    expect(screen.getByTestId('embed-placeholder')).toBeInTheDocument();
  });
});
