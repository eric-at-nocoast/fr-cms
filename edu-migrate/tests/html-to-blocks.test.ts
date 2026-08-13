import { htmlToBlocks } from '../src/html-to-blocks';

it('empty input -> empty array', () => {
  expect(htmlToBlocks('')).toEqual([]);
  expect(htmlToBlocks('   ')).toEqual([]);
});
it('paragraph', () => {
  expect(htmlToBlocks('<p>Hello world</p>')).toEqual([
    { type: 'paragraph', children: [{ type: 'text', text: 'Hello world' }] },
  ]);
});
it('headings map to level', () => {
  expect(htmlToBlocks('<h2>Title</h2>')[0]).toEqual({
    type: 'heading',
    level: 2,
    children: [{ type: 'text', text: 'Title' }],
  });
});
it('unordered list', () => {
  expect(htmlToBlocks('<ul><li>a</li><li>b</li></ul>')[0]).toEqual({
    type: 'list',
    format: 'unordered',
    children: [
      { type: 'list-item', children: [{ type: 'text', text: 'a' }] },
      { type: 'list-item', children: [{ type: 'text', text: 'b' }] },
    ],
  });
});
it('inline marks and links', () => {
  const out = htmlToBlocks('<p>see <a href="https://x.test">x</a> and <strong>bold</strong></p>');
  expect(out[0]).toEqual({
    type: 'paragraph',
    children: [
      { type: 'text', text: 'see ' },
      { type: 'link', url: 'https://x.test', children: [{ type: 'text', text: 'x' }] },
      { type: 'text', text: ' and ' },
      { type: 'text', text: 'bold', bold: true },
    ],
  });
});
it('bare text without wrapping tag -> paragraph', () => {
  expect(htmlToBlocks('just text')).toEqual([
    { type: 'paragraph', children: [{ type: 'text', text: 'just text' }] },
  ]);
});
it('image becomes image block', () => {
  expect(htmlToBlocks('<img src="https://x.test/a.png" alt="A">')[0]).toEqual({
    type: 'image',
    image: { url: 'https://x.test/a.png', alternativeText: 'A' },
    children: [{ type: 'text', text: '' }],
  });
});
it('empty list emits no list block', () => {
  expect(htmlToBlocks('<ul></ul>')).toEqual([]);
  expect(htmlToBlocks('<ol>   </ol>')).toEqual([]);
});
it('anchor with fragment href -> plain text, no link node', () => {
  expect(htmlToBlocks('<p><a href="#">click</a></p>')).toEqual([
    { type: 'paragraph', children: [{ type: 'text', text: 'click' }] },
  ]);
});
it('anchor with empty href -> plain text, no link node', () => {
  expect(htmlToBlocks('<p><a href="">x</a></p>')).toEqual([
    { type: 'paragraph', children: [{ type: 'text', text: 'x' }] },
  ]);
});
it('anchor with valid absolute url -> link node', () => {
  expect(htmlToBlocks('<p><a href="https://example.test">link</a></p>')).toEqual([
    {
      type: 'paragraph',
      children: [
        { type: 'link', url: 'https://example.test', children: [{ type: 'text', text: 'link' }] },
      ],
    },
  ]);
});
