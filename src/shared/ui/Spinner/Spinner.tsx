import './Spinner.css';

interface SpinnerProps {
  label: string;
}

export function Spinner({ label }: SpinnerProps) {
  return (
    <output className="shared-spinner" aria-live="polite">
      <span className="shared-spinner__visual" aria-hidden="true" />
      <span className="shared-spinner__label">{label}</span>
    </output>
  );
}
