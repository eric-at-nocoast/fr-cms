import { Accordion } from '@trussworks/react-uswds';
import { BlocksRenderer } from '@strapi/blocks-react-renderer';
import type { Block } from '../../lib/types';

type Props = Extract<Block, { __component: 'blocks.accordion' }>;

export function AccordionBlock({ heading, items }: Props) {
  const accordionItems = items.map((item, i) => ({
    id: `acc-${i}`,
    title: item.label,
    content: (item.body && item.body.length > 0 ? (
      <BlocksRenderer content={item.body as never} />
    ) : null) as React.ReactNode,
    expanded: false,
    headingLevel: 'h3' as const,
  }));
  return (
    <section>
      {heading ? <h2>{heading}</h2> : null}
      <Accordion items={accordionItems} />
    </section>
  );
}
