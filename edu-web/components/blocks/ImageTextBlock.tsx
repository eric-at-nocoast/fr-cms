// edu-web/components/blocks/ImageTextBlock.tsx
import Image from 'next/image';
import type { Block } from '../../lib/types';
import { RichText } from './RichText';
import styles from './ImageTextBlock.module.css';

type Props = Extract<Block, { __component: 'blocks.image-text' }>;

export function ImageTextBlock({ content, image, imageAlt, position = 'right' }: Props) {
  const text =
    content && content.length ? (
      <RichText __component="blocks.rich-text" content={content} />
    ) : null;
  const media = image?.url ? (
    <figure className={styles.media}>
      <Image
        src={image.url}
        alt={imageAlt ?? image.alternativeText ?? ''}
        width={image.width ?? 800}
        height={image.height ?? 450}
      />
    </figure>
  ) : null;

  if (!media) return <div className={styles.wrap}>{text}</div>;

  return (
    <div className={`${styles.wrap} grid-row grid-gap`}>
      {position === 'left' && <div className="tablet:grid-col-5">{media}</div>}
      <div className="tablet:grid-col">{text}</div>
      {position === 'right' && <div className="tablet:grid-col-5">{media}</div>}
    </div>
  );
}
