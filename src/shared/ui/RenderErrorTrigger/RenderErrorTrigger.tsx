import { useState, type ReactNode } from 'react';

import { ErrorBoundary } from '../ErrorBoundary';
import styles from './RenderErrorTrigger.module.css';
import { Button } from '../Button';

interface RenderErrorTriggerProps {
  children: ReactNode;
}

interface ThrowOnRenderProps {
  shouldThrow: boolean;
}

function ThrowOnRender({ shouldThrow }: ThrowOnRenderProps) {
  if (shouldThrow) {
    throw new Error('Test render error triggered manually');
  }

  return null;
}

export function RenderErrorTrigger({ children }: RenderErrorTriggerProps) {
  const [shouldThrow, setShouldThrow] = useState(false);

  const resetError = () => {
    setShouldThrow(false);
  };

  return (
    <div className={styles.wrapper}>
      <Button
        type="button"
        className={styles.trigger}
        onClick={() => setShouldThrow(true)}
        disabled={shouldThrow}
        aria-label="Trigger render error"
        title="Trigger render error"
      >
        <svg
          viewBox="0 0 24 24"
          width="13"
          height="13"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10.3 3.9 2.5 17.4A2 2 0 0 0 4.2 20h15.6a2 2 0 0 0 1.7-2.6L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      </Button>

      <ErrorBoundary onReset={resetError}>
        <ThrowOnRender shouldThrow={shouldThrow} />
        {children}
      </ErrorBoundary>
    </div>
  );
}
