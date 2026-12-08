import type { ComponentPropsWithoutRef } from 'react';
import './Input.css';

type InputProps = ComponentPropsWithoutRef<'input'>;

export function Input({ className, ...props }: InputProps) {
  return <input className={className ? `shared-input ${className}` : 'shared-input'} {...props} />;
}
