import { Card, CardBody, CardGroup, CardHeader } from '@trussworks/react-uswds';
import type { Block } from '../../lib/types';
import { RichText } from './RichText';
import styles from './CardGridBlock.module.css';

type Props = Extract<Block, { __component: 'blocks.card-grid' }>;

export function CardGridBlock({ heading, items }: Props) {
  return (
    <section>
      {heading ? <h2>{heading}</h2> : null}
      <CardGroup>
        {items.map((item, i) => (
          <Card key={i}>
            {item.title ? (
              <CardHeader>
                <h3 className="usa-card__heading">{item.title}</h3>
              </CardHeader>
            ) : null}
            <CardBody>
              {item.content && item.content.length ? (
                <div className={styles.content}>
                  <RichText __component="blocks.rich-text" content={item.content} />
                </div>
              ) : null}
              {item.description ? <p>{item.description}</p> : null}
              {item.linkUrl ? <a href={item.linkUrl}>{item.linkLabel ?? 'Learn more'}</a> : null}
            </CardBody>
          </Card>
        ))}
      </CardGroup>
    </section>
  );
}
