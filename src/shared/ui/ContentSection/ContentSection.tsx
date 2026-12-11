import type { PropsWithChildren } from 'react';
import './ContentSection.css';

interface ContentSectionProps extends PropsWithChildren {
  title: string;
  className?: string;
}

export function ContentSection({ title, children, className }: ContentSectionProps) {
  return (
    <section
      className={className ? `shared-content-section ${className}` : 'shared-content-section'}
      aria-label={title}
    >
      <h2>{title}</h2>
      {children}
    </section>
  );
}
