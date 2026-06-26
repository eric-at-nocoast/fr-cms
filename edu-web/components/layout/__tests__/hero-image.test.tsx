import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HeroImage } from '../HeroImage';

describe('HeroImage', () => {
  it('renders the hero image with alt text from the media field', () => {
    render(
      <HeroImage
        media={{
          url: 'https://cms.test/uploads/crops.jpg',
          alternativeText: 'A field of crops',
          width: 1200,
          height: 600,
        }}
      />
    );
    expect(screen.getByRole('img', { name: 'A field of crops' })).toBeInTheDocument();
  });

  it('renders nothing when heroImage is absent', () => {
    const { container } = render(<HeroImage media={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing when media has no url', () => {
    const { container } = render(<HeroImage media={{ url: '', alternativeText: 'x' } as never} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders a decorative image (empty alt) when alt text is missing', () => {
    const { container } = render(
      <HeroImage media={{ url: 'https://cms.test/uploads/h.jpg', width: 800, height: 400 }} />
    );
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img).toHaveAttribute('alt', '');
  });
});
