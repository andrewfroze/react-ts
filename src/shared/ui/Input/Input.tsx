import type { ComponentProps } from 'react';
import './Input.css';

type InputProps = ComponentProps<'input'>;

export function Input({ className, ...props }: InputProps) {
  return <input className={className ? `shared-input ${className}` : 'shared-input'} {...props} />;
}
