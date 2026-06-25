import type { Core } from '@strapi/types';

export async function seedCropInsurance(strapi: Core.Strapi): Promise<void> {
  const docs = strapi.documents;

  const findBySlug = async (uid: any, slug: string) =>
    (await docs(uid).findMany({ filters: { slug: { $eq: slug } } }))[0];

  // Topic
  const topic =
    (await findBySlug('api::topic.topic', 'crop-insurance')) ??
    (await docs('api::topic.topic').create({
      data: {
        name: 'Crop Insurance',
        slug: 'crop-insurance',
        origin: 'farmraise',
        sourceId: 'topic-crop-insurance',
        sourceVersion: '1.0.0',
      },
    }));
  await docs('api::topic.topic').publish({ documentId: topic.documentId });

  // Edu page
  if (!(await findBySlug('api::edu-page.edu-page', 'crop-insurance-101'))) {
    const page = await docs('api::edu-page.edu-page').create({
      data: {
        title: 'Crop Insurance 101',
        slug: 'crop-insurance-101',
        kind: 'article',
        summary: 'Introductory education on crop insurance and USDA RMA/FSA resources.',
        topic: topic.documentId,
        origin: 'farmraise',
        sourceId: 'page-crop-insurance-101',
        sourceVersion: '1.0.0',
        seo: {
          metaTitle: 'Crop Insurance 101',
          metaDescription: 'Intro to crop insurance.',
          noindex: false,
        },
        body: [
          {
            __component: 'blocks.rich-text',
            content: [
              {
                type: 'paragraph',
                children: [
                  { type: 'text', text: 'Federal crop insurance is administered by USDA RMA.' },
                ],
              },
            ],
          },
          {
            __component: 'blocks.accordion',
            heading: 'Federal Crop Insurance',
            items: [
              {
                label: 'Government-Backed',
                body: [
                  {
                    type: 'paragraph',
                    children: [{ type: 'text', text: 'Subsidized by the federal government.' }],
                  },
                ],
              },
            ],
          },
          {
            __component: 'blocks.comparison',
            heading: 'WFRP vs Micro Farm',
            columnALabel: 'WFRP',
            columnBLabel: 'Micro Farm',
            rows: [{ label: 'Revenue Limit', valueA: '$17M', valueB: '$350k' }],
          },
          {
            __component: 'blocks.embed',
            embedType: 'resource-finder',
            config: { tool: 'crop-insurance-finder' },
          },
        ],
      },
    });
    await docs('api::edu-page.edu-page').publish({ documentId: page.documentId });
  }

  // Program
  if (!(await findBySlug('api::program.program', 'wfrp'))) {
    const program = await docs('api::program.program').create({
      data: {
        name: 'Whole-Farm Revenue Protection',
        slug: 'wfrp',
        programType: 'service',
        maxAmount: '$17M',
        topic: topic.documentId,
        origin: 'farmraise',
        sourceId: 'program-wfrp',
        sourceVersion: '1.0.0',
      },
    });
    await docs('api::program.program').publish({ documentId: program.documentId });
  }

  // Program update
  if (!(await findBySlug('api::program-update.program-update', 'rma-expands-wfrp'))) {
    const update = await docs('api::program-update.program-update').create({
      data: {
        title: 'RMA expands WFRP eligibility',
        slug: 'rma-expands-wfrp',
        publishDate: '2026-03-15',
        excerpt: 'New counties added.',
        triggeringDisaster: 'Drought',
        origin: 'farmraise',
        sourceId: 'update-rma-wfrp',
        sourceVersion: '1.0.0',
      },
    });
    await docs('api::program-update.program-update').publish({ documentId: update.documentId });
  }
}
