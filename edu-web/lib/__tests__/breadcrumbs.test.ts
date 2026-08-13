import { describe, it, expect } from 'vitest';
import { buildTrail } from '../breadcrumbs';
import type { EduPage } from '../types';

describe('buildTrail', () => {
  it('builds Home / topic / page', () => {
    const page = {
      title: 'Crop Insurance 101',
      slug: 'crop-insurance-101',
      topic: { name: 'Crop Insurance', slug: 'crop-insurance', parent: null },
    } as unknown as EduPage;
    const trail = buildTrail(page);
    expect(trail.map((c) => c.label)).toEqual(['Home', 'Crop Insurance', 'Crop Insurance 101']);
    expect(trail[1].href).toBe('/crop-insurance');
    expect(trail[2].href).toBeUndefined();
  });
});
