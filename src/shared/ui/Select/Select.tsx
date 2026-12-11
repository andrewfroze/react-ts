import type { ComponentPropsWithoutRef } from 'react';
import './Select.css';

type SelectProps = ComponentPropsWithoutRef<'select'>;

export function Select({ className, ...props }: SelectProps) {
  return (
    <select className={className ? `shared-select ${className}` : 'shared-select'} {...props} />
  );
}
