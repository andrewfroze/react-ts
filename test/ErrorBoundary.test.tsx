import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';

function ThrowOnRender({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Render failed');
  }

  return <p>Child content</p>;
}

function RetryableErrorBoundary() {
  const [shouldThrow, setShouldThrow] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setShouldThrow(true)}>
        Cause render error
      </button>
      <ErrorBoundary onReset={() => setShouldThrow(false)}>
        <ThrowOnRender shouldThrow={shouldThrow} />
      </ErrorBoundary>
    </>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

it('shows its fallback after a render error and retries the child when Retry is clicked', async () => {
  const user = userEvent.setup();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<RetryableErrorBoundary />);

  await user.click(screen.getByRole('button', { name: 'Cause render error' }));

  expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong.');
  expect(screen.queryByText('Child content')).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Retry' }));

  expect(screen.getByText('Child content')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('renders normal children without altering their content or adding a wrapper', () => {
  const { container } = render(
    <ErrorBoundary>
      <h1>Weather</h1>
      <p>Current conditions</p>
    </ErrorBoundary>,
  );

  expect(screen.getByRole('heading', { name: 'Weather' })).toBeInTheDocument();
  expect(screen.getByText('Current conditions')).toBeInTheDocument();
  expect(container.children).toHaveLength(2);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
