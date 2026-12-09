export const logger = {
  error(error: Error, componentStack: string | null | undefined): void {
    console.error('React rendering error:', {
      error,
      componentStack,
    });
  },
};
