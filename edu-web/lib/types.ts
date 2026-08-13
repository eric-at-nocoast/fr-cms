export interface SeoMeta {
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  noindex?: boolean;
  ogImage?: { url: string; alternativeText?: string } | null;
}

export interface MediaField {
  url: string;
  alternativeText?: string;
  width?: number;
  height?: number;
}

export type Block =
  | { __component: 'blocks.rich-text'; content: unknown[] }
  | {
      __component: 'blocks.accordion';
      heading?: string;
      items: { label: string; body: unknown[] }[];
    }
  | {
      __component: 'blocks.comparison';
      heading?: string;
      columnALabel?: string;
      columnBLabel?: string;
      rows: { label: string; valueA?: string; valueB?: string }[];
    }
  | {
      __component: 'blocks.callout-cta';
      heading?: string;
      text?: string;
      buttonLabel?: string;
      buttonUrl?: string;
      style?: string;
    }
  | { __component: 'blocks.media'; media?: MediaField | null; caption?: string }
  | {
      __component: 'blocks.embed';
      embedType: string;
      config?: unknown;
      src?: string;
      title?: string;
    }
  | {
      __component: 'blocks.card-grid';
      heading?: string;
      items: {
        title?: string;
        description?: string;
        image?: MediaField | null;
        linkLabel?: string;
        linkUrl?: string;
        content?: unknown[];
      }[];
    }
  | {
      __component: 'blocks.steps';
      heading?: string;
      items: {
        stepNumber?: number;
        title: string;
        body?: unknown[];
        actionLabel?: string;
        actionUrl?: string;
      }[];
    }
  | {
      __component: 'blocks.video';
      videoUrl: string;
      thumbnail?: MediaField | null;
      title?: string;
      duration?: string;
      publishDate?: string;
      description?: string;
    }
  | {
      __component: 'blocks.promo';
      heading?: string;
      text?: string;
      ctaLabel?: string;
      ctaUrl?: string;
      rating?: string;
      socialProof?: string;
      images?: MediaField[];
    }
  | {
      __component: 'blocks.section';
      kicker?: string;
      heading?: string;
      body?: unknown[];
      image?: MediaField | null;
      imageAlt?: string;
      imagePosition?: 'none' | 'left' | 'right' | 'top';
      calloutHeading?: string;
      calloutText?: string;
    }
  | {
      __component: 'blocks.image-text';
      content?: unknown[];
      image?: MediaField | null;
      imageAlt?: string;
      position?: 'left' | 'right';
    }
  | {
      __component: 'blocks.html-embed';
      title?: string;
      src?: string;
      html?: string;
      embedKind?: 'iframe' | 'google-form' | 'slideshow' | 'checklist' | 'svg' | 'custom';
    };

export interface Topic {
  id: number;
  name: string;
  slug: string;
  description?: string;
  order?: number;
  parent?: Topic | null;
  children?: Topic[];
}

export interface EduPage {
  id: number;
  title: string;
  slug: string;
  kind: 'article' | 'landing';
  summary?: string;
  heroImage?: MediaField | null;
  topic?: Topic | null;
  seo?: SeoMeta | null;
  body: Block[];
}

export interface Program {
  id: number;
  name: string;
  slug: string;
  programType?: string;
  maxAmount?: string;
  deadline?: string;
  tags?: string[];
  moreInfoUrl?: string;
}

export interface ProgramUpdate {
  id: number;
  title: string;
  slug: string;
  publishDate: string;
  excerpt?: string;
  triggeringDisaster?: string;
  applicationDeadline?: string;
  tags?: string[];
}

export interface Resource {
  id: number;
  title: string;
  category?: string;
  description?: string;
  googleSheetsUrl?: string;
  downloadUrl?: string;
}

export interface NavItem {
  label: string;
  url?: string;
  topic?: { slug: string } | null;
}

export interface HubConfig {
  siteName?: string;
  logo?: MediaField | null;
  theme?: { primaryColor?: string; secondaryColor?: string; fontFamily?: string } | null;
  nav?: NavItem[];
  showVendorPromo?: boolean;
}
