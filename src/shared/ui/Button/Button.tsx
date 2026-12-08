import type { ComponentPropsWithoutRef } from 'react';
import './Button.css';

type ButtonProps = ComponentPropsWithoutRef<'button'>;

export function Button({ className, ...props }: ButtonProps) {
  return (
    <button className={className ? `shared-button ${className}` : 'shared-button'} {...props} />
  );
}
