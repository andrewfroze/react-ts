import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RenderErrorTrigger } from '@/shared/ui/RenderErrorTrigger';

afterEach(() => {
  vi.restoreAllMocks();
});

it('triggers the boundary fallback and restores its children on Retry', async () => {
  const user = userEvent.setup();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(
    <RenderErrorTrigger>
      <p>Protected content</p>
    </RenderErrorTrigger>,
  );

  expect(screen.getByText('Protected content')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Trigger render error' }));

  expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong.');
  expect(screen.queryByText('Protected content')).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Retry' }));

  expect(screen.getByText('Protected content')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
