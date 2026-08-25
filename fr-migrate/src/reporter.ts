import { CoverageEntry, MissingAlt } from './types';

export function renderCoverageMd(entries: CoverageEntry[]): string {
  // Group entries by collection
  const grouped = new Map<string, CoverageEntry[]>();
  for (const entry of entries) {
    if (!grouped.has(entry.collection)) {
      grouped.set(entry.collection, []);
    }
    grouped.get(entry.collection)!.push(entry);
  }

  const lines: string[] = [];
  for (const [collection, collectionEntries] of grouped) {
    lines.push(`## ${collection}`);
    for (const entry of collectionEntries) {
      // Mark unmapped entries visibly
      const flag = entry.disposition === 'unmapped' ? ' **[UNMAPPED]**' : '';
      lines.push(`- ${entry.field}: ${entry.disposition}${flag}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function renderMissingAltCsv(rows: MissingAlt[]): string {
  const lines: string[] = ['collection,itemSlug,field,file'];
  for (const row of rows) {
    lines.push(`${row.collection},${row.itemSlug},${row.field},${row.file}`);
  }
  return lines.join('\n');
}
