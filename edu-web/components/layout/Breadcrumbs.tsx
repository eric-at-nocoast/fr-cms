import { BreadcrumbBar, Breadcrumb, BreadcrumbLink } from '@trussworks/react-uswds';

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  return (
    <BreadcrumbBar>
      {trail.map((crumb, i) =>
        crumb.href ? (
          <Breadcrumb key={i}>
            <BreadcrumbLink href={crumb.href}>{crumb.label}</BreadcrumbLink>
          </Breadcrumb>
        ) : (
          <Breadcrumb key={i} current>
            {crumb.label}
          </Breadcrumb>
        )
      )}
    </BreadcrumbBar>
  );
}
