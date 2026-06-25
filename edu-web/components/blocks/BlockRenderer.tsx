import type { Block } from '../../lib/types';
import { RichText } from './RichText';
import { Media } from './Media';
import { Video } from './Video';
import { EmbedPlaceholder } from './EmbedPlaceholder';

export function BlockRenderer({
  blocks,
  showVendorPromo,
}: {
  blocks: Block[];
  showVendorPromo: boolean;
}) {
  return (
    <>
      {blocks.map((block, i) => {
        switch (block.__component) {
          case 'blocks.rich-text':
            return <RichText key={i} {...block} />;
          case 'blocks.media':
            return <Media key={i} {...block} />;
          case 'blocks.video':
            return <Video key={i} {...block} />;
          case 'blocks.embed':
            return <EmbedPlaceholder key={i} {...block} />;
          default:
            // Structured + promo blocks are added in Tasks 5 and 6.
            return null;
        }
      })}
    </>
  );
}
