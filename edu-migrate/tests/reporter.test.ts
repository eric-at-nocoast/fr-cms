import { renderCoverageMd, renderMissingAltCsv } from '../src/reporter';

describe('reporter', () => {
  it('coverage md groups by collection and flags unmapped', () => {
    const md = renderCoverageMd([
      { collection: 'crop-insurance', field: 'name', disposition: 'mapped-field' },
      { collection: 'crop-insurance', field: 'mystery', disposition: 'unmapped' },
    ]);
    expect(md).toContain('## crop-insurance');
    expect(md).toContain('mystery');
    expect(md).toContain('unmapped');
  });

  it('csv has header + rows', () => {
    const csv = renderMissingAltCsv([
      { collection: 'c', itemSlug: 's', field: 'featured-image', file: 'assets/x.jpg' },
    ]);
    expect(csv.split('\n')[0]).toBe('collection,itemSlug,field,file');
    expect(csv).toContain('assets/x.jpg');
  });
});
