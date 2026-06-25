import { BlocksRenderer } from '@strapi/blocks-react-renderer';
import type { Block } from '../../lib/types';

type Props = Extract<Block, { __component: 'blocks.rich-text' }>;

export function RichText({ content }: Props) {
  // The CMS stores Strapi "blocks" rich text; the renderer expects that node array.
  return <BlocksRenderer content={content as never} />;
}
