import { Component, type ErrorInfo, type ReactNode } from 'react';

import { logger } from '@/shared/lib/logger';
import { Button } from '@/shared/ui/Button';

import styles from './ErrorBoundary.module.css';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, retry: () => void) => ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    logger.error(error, info.componentStack ?? null);
  }

  handleRetry = (): void => {
    this.props.onReset?.();

    this.setState({
      hasError: false,
      error: null,
    });
  };

  render(): ReactNode {
    const { children, fallback } = this.props;
    const { hasError, error } = this.state;

    if (hasError && error) {
      if (fallback) {
        return fallback(error, this.handleRetry);
      }

      return (
        <div role="alert" className={styles.errorBoundary}>
          <p className={styles.errorMessage}>Something went wrong.</p>
          <Button type="button" onClick={this.handleRetry}>
            Retry
          </Button>
        </div>
      );
    }

    return children;
  }
}
