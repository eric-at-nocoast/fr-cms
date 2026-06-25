import type { Block } from '../../lib/types';
import { RichText } from './RichText';
import { Media } from './Media';
import { Video } from './Video';
import { EmbedPlaceholder } from './EmbedPlaceholder';
import { AccordionBlock } from './AccordionBlock';
import { ComparisonBlock } from './ComparisonBlock';
import { CardGridBlock } from './CardGridBlock';
import { StepsBlock } from './StepsBlock';
import { CalloutCtaBlock } from './CalloutCtaBlock';
import { PromoBlock } from './PromoBlock';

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
          case 'blocks.accordion':
            return <AccordionBlock key={i} {...block} />;
          case 'blocks.comparison':
            return <ComparisonBlock key={i} {...block} />;
          case 'blocks.card-grid':
            return <CardGridBlock key={i} {...block} />;
          case 'blocks.steps':
            return <StepsBlock key={i} {...block} />;
          case 'blocks.callout-cta':
            return <CalloutCtaBlock key={i} {...block} />;
          case 'blocks.promo':
            return showVendorPromo ? <PromoBlock key={i} {...block} /> : null;
          default:
            return null;
        }
      })}
    </>
  );
}
