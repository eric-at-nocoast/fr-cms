import { SummaryBox, SummaryBoxHeading, SummaryBoxContent } from '@trussworks/react-uswds';
import type { Block } from '../../lib/types';

type Props = Extract<Block, { __component: 'blocks.callout-cta' }>;

export function CalloutCtaBlock({ heading, text, buttonLabel, buttonUrl }: Props) {
  return (
    <SummaryBox>
      {heading ? <SummaryBoxHeading headingLevel="h3">{heading}</SummaryBoxHeading> : null}
      <SummaryBoxContent>
        {text ? <p>{text}</p> : null}
        {buttonUrl ? (
          <a className="usa-button" href={buttonUrl}>
            {buttonLabel ?? 'Learn more'}
          </a>
        ) : null}
      </SummaryBoxContent>
    </SummaryBox>
  );
}
