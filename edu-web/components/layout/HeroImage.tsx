import Image from 'next/image';
import type { MediaField } from '../../lib/types';
import styles from './HeroImage.module.css';

type Props = { media?: MediaField | null };

/**
 * Renders the top-level EduPage hero image that leads each hub page in Webflow.
 * Graceful when absent (no media / no url). Alt comes from the media field; many
 * migrated heroes have empty alt (see missing-alt.csv) and render as decorative
 * until editorially filled before 508 go-live. Styled behind --edu-hero-* tokens
 * so #3c can restyle without touching this JSX.
 */
export function HeroImage({ media }: Props) {
  if (!media?.url) return null;
  return (
    <figure className={styles.hero}>
      <Image
        src={media.url}
        alt={media.alternativeText ?? ''}
        width={media.width ?? 1200}
        height={media.height ?? 600}
        priority
      />
    </figure>
  );
}
