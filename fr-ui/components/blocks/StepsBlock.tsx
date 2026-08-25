import type { Block } from '../../lib/types';

type Props = Extract<Block, { __component: 'blocks.steps' }>;

export function StepsBlock({ heading, items }: Props) {
  return (
    <section>
      {heading ? <h2>{heading}</h2> : null}
      <ol className="usa-process-list">
        {items.map((item, i) => (
          <li key={i} className="usa-process-list__item">
            <h3 className="usa-process-list__heading">{item.title}</h3>
            {item.actionUrl ? <a href={item.actionUrl}>{item.actionLabel ?? 'Continue'}</a> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
