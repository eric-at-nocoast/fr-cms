import { Table } from '@trussworks/react-uswds';
import type { Block } from '../../lib/types';

type Props = Extract<Block, { __component: 'blocks.comparison' }>;

export function ComparisonBlock({ heading, columnALabel, columnBLabel, rows }: Props) {
  return (
    <section>
      {heading ? <h2>{heading}</h2> : null}
      <Table bordered>
        <thead>
          <tr>
            <th scope="col"> </th>
            <th scope="col">{columnALabel ?? 'A'}</th>
            <th scope="col">{columnBLabel ?? 'B'}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <th scope="row">{row.label}</th>
              <td>{row.valueA}</td>
              <td>{row.valueB}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </section>
  );
}
