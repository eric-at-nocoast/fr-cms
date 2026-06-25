import Image from 'next/image';
import type { Block } from '../../lib/types';

type Props = Extract<Block, { __component: 'blocks.media' }>;

export function Media({ media, caption }: Props) {
  if (!media?.url) return null;
  return (
    <figure>
      <Image
        src={media.url}
        alt={media.alternativeText ?? ''}
        width={media.width ?? 800}
        height={media.height ?? 450}
      />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
