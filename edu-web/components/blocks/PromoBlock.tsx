import type { Block } from '../../lib/types';

type Props = Extract<Block, { __component: 'blocks.promo' }>;

export function PromoBlock({ heading, text, ctaLabel, ctaUrl, rating, socialProof }: Props) {
  return (
    <aside className="promo-block" aria-label="Promotion">
      {heading ? <h2>{heading}</h2> : null}
      {text ? <p>{text}</p> : null}
      {rating ? <p className="promo-rating">{rating}</p> : null}
      {socialProof ? <p className="promo-social-proof">{socialProof}</p> : null}
      {ctaUrl ? (
        <a className="usa-button" href={ctaUrl}>
          {ctaLabel ?? 'Learn more'}
        </a>
      ) : null}
    </aside>
  );
}
