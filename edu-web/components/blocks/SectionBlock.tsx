// edu-web/components/blocks/SectionBlock.tsx
import Image from 'next/image';
import type { Block } from '../../lib/types';
import { RichText } from './RichText';
import styles from './SectionBlock.module.css';

type Props = Extract<Block, { __component: 'blocks.section' }>;

export function SectionBlock({
  kicker,
  heading,
  body,
  image,
  imageAlt,
  imagePosition = 'none',
  calloutHeading,
  calloutText,
}: Props) {
  const hasImage = !!image?.url && imagePosition !== 'none';
  const sideways = hasImage && (imagePosition === 'left' || imagePosition === 'right');

  const text = (
    <div>
      {kicker ? <p className={styles.kicker}>{kicker}</p> : null}
      {heading ? <h2>{heading}</h2> : null}
      {body && body.length ? <RichText __component="blocks.rich-text" content={body} /> : null}
    </div>
  );

  const media = hasImage ? (
    <figure className={styles.media}>
      <Image
        src={image!.url}
        alt={imageAlt ?? image!.alternativeText ?? ''}
        width={image!.width ?? 800}
        height={image!.height ?? 450}
      />
    </figure>
  ) : null;

  return (
    <section className={styles.section}>
      {imagePosition === 'top' && media}
      {sideways ? (
        <div className="grid-row grid-gap">
          {imagePosition === 'left' && <div className="tablet:grid-col-5">{media}</div>}
          <div className="tablet:grid-col">{text}</div>
          {imagePosition === 'right' && <div className="tablet:grid-col-5">{media}</div>}
        </div>
      ) : (
        text
      )}
      {calloutHeading || calloutText ? (
        <aside className={styles.callout}>
          {calloutHeading ? <strong>{calloutHeading}</strong> : null}
          {calloutText ? <p>{calloutText}</p> : null}
        </aside>
      ) : null}
    </section>
  );
}
