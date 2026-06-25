import type React from 'react';
import type { Block } from '../../lib/types';
import { RichText } from './RichText';
import { Media } from './Media';
import { Video } from './Video';
import { EmbedBlock } from './EmbedBlock';
import { AccordionBlock } from './AccordionBlock';
import { ComparisonBlock } from './ComparisonBlock';
import { CardGridBlock } from './CardGridBlock';
import { StepsBlock } from './StepsBlock';
import { CalloutCtaBlock } from './CalloutCtaBlock';
import { PromoBlock } from './PromoBlock';
import { SectionBlock } from './SectionBlock';
import { ImageTextBlock } from './ImageTextBlock';
import { HtmlEmbedBlock } from './HtmlEmbedBlock';

function renderOne(block: Block, i: number, showVendorPromo: boolean): React.ReactElement | null {
  switch (block.__component) {
    case 'blocks.rich-text':
      return <RichText {...block} />;
    case 'blocks.media':
      return <Media {...block} />;
    case 'blocks.video':
      return <Video {...block} />;
    case 'blocks.embed':
      return <EmbedBlock {...block} />;
    case 'blocks.accordion':
      return <AccordionBlock {...block} />;
    case 'blocks.comparison':
      return <ComparisonBlock {...block} />;
    case 'blocks.card-grid':
      return <CardGridBlock {...block} />;
    case 'blocks.steps':
      return <StepsBlock {...block} />;
    case 'blocks.callout-cta':
      return <CalloutCtaBlock {...block} />;
    case 'blocks.section':
      return <SectionBlock {...block} />;
    case 'blocks.image-text':
      return <ImageTextBlock {...block} />;
    case 'blocks.html-embed':
      return <HtmlEmbedBlock {...block} />;
    case 'blocks.promo':
      return showVendorPromo ? <PromoBlock {...block} /> : null;
    default:
      return null;
  }
}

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
        const rendered = renderOne(block, i, showVendorPromo);
        return rendered ? (
          <div data-block={block.__component} key={i}>
            {rendered}
          </div>
        ) : null;
      })}
    </>
  );
}
