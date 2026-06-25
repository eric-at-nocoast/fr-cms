import { Card, CardBody, CardGroup, CardHeader } from '@trussworks/react-uswds';
import type { Block } from '../../lib/types';

type Props = Extract<Block, { __component: 'blocks.card-grid' }>;

export function CardGridBlock({ heading, items }: Props) {
  return (
    <section>
      {heading ? <h2>{heading}</h2> : null}
      <CardGroup>
        {items.map((item, i) => (
          <Card key={i}>
            <CardHeader>
              <h3 className="usa-card__heading">{item.title}</h3>
            </CardHeader>
            <CardBody>
              {item.description ? <p>{item.description}</p> : null}
              {item.linkUrl ? <a href={item.linkUrl}>{item.linkLabel ?? 'Learn more'}</a> : null}
            </CardBody>
          </Card>
        ))}
      </CardGroup>
    </section>
  );
}
