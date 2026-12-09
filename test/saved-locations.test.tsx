import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchPage } from '@/pages/search-page';

const fetchMock = vi.fn<typeof fetch>();
const bostonCandidates = {
  results: [
    {
      id: 1,
      name: 'Boston',
      latitude: 42.36,
      longitude: -71.06,
      country: 'United States',
      admin1: 'Massachusetts',
    },
  ],
};

function jsonResponse(payload: object): Response {
  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json' },
  });
}

function findSavedLocationsSection() {
  return screen.findByRole('region', { name: 'Saved locations' });
}

async function searchAndSelectBoston(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(
    await screen.findByRole('button', { name: 'Boston, Massachusetts, United States' }),
  );
}

function getRefreshIcon(button: HTMLElement): SVGSVGElement {
  const icon = button.querySelector('svg');
  if (icon === null) {
    throw new Error('Expected the refresh icon to render.');
  }
  return icon;
}

function expectRefetchButtonAnimating(button: HTMLElement, icon: SVGSVGElement) {
  expect(icon).toHaveClass('shared-refresh-icon--spinning');
  expect(button).toBeDisabled();
}

beforeEach(() => {
  fetchMock.mockReset();
  window.localStorage.clear();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('adds and updates the same location, then removes it', async () => {
  const user = userEvent.setup();
  fetchMock
    .mockResolvedValueOnce(jsonResponse(bostonCandidates))
    .mockResolvedValueOnce(jsonResponse({ current: { temperature_2m: 68, weather_code: 2 } }))
    .mockResolvedValueOnce(jsonResponse(bostonCandidates))
    .mockResolvedValueOnce(jsonResponse({ current: { temperature_2m: 70, weather_code: 3 } }));
  render(<SearchPage />);

  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Boston');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Units' }), 'imperial');
  await searchAndSelectBoston(user);
  const addButton = await screen.findByRole('button', { name: 'Add to saved locations' });
  expect(addButton).toHaveAttribute('title', 'Add to saved locations');
  expect(within(addButton).getByAltText('')).toHaveAttribute(
    'src',
    'https://img.icons8.com/ios/50/save-as.png',
  );
  await user.click(addButton);

  const savedSection = await findSavedLocationsSection();
  expect(within(savedSection).getByText('Temperature: 68 °F')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(
    await screen.findByRole('button', { name: 'Boston, Massachusetts, United States' }),
  );
  const updateButton = await screen.findByRole('button', { name: 'Update saved location' });
  expect(updateButton).toHaveAttribute('title', 'Update saved location');
  expect(within(updateButton).getByAltText('')).toHaveAttribute(
    'src',
    'https://img.icons8.com/ios/50/save-as.png',
  );
  await user.click(updateButton);

  expect(within(savedSection).getByText('Temperature: 70 °F')).toBeInTheDocument();
  expect(within(savedSection).getAllByRole('listitem')).toHaveLength(1);

  await user.click(
    within(savedSection).getByRole('button', {
      name: 'Remove Boston, Massachusetts, United States',
    }),
  );
  expect(within(savedSection).getByText('No saved locations yet.')).toBeInTheDocument();
});

it('ignores a repeated refetch click while keeping the search Results section unchanged', async () => {
  const user = userEvent.setup();
  let resolveRefetch: ((response: Response) => void) | undefined;
  fetchMock
    .mockResolvedValueOnce(jsonResponse(bostonCandidates))
    .mockResolvedValueOnce(jsonResponse({ current: { temperature_2m: 12, weather_code: 1 } }))
    .mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          resolveRefetch = resolve;
        }),
    );
  render(<SearchPage />);

  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Boston');
  await searchAndSelectBoston(user);
  await user.click(await screen.findByRole('button', { name: 'Add to saved locations' }));

  const savedSection = await findSavedLocationsSection();
  const resultsSection = screen.getByRole('region', { name: 'Results' });
  await user.click(
    within(savedSection).getByRole('button', {
      name: 'Refetch Boston, Massachusetts, United States',
    }),
  );

  const refetchButton = within(savedSection).getByRole('button', {
    name: 'Refreshing Boston, Massachusetts, United States',
  });
  const refreshIcon = getRefreshIcon(refetchButton);
  expectRefetchButtonAnimating(refetchButton, refreshIcon);
  expect(fetchMock).toHaveBeenCalledTimes(3);
  await user.click(refetchButton);
  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(within(savedSection).getByText('Temperature: 12 °C')).toBeInTheDocument();

  await act(() => {
    if (resolveRefetch === undefined) {
      throw new Error('Expected the refetch request to start.');
    }
    resolveRefetch(jsonResponse({ current: { temperature_2m: 16, weather_code: 3 } }));
  });

  expect(await within(savedSection).findByText('Temperature: 16 °C')).toBeInTheDocument();
  expect(within(resultsSection).getByText('Temperature: 12 °C')).toBeInTheDocument();
  expectRefetchButtonAnimating(refetchButton, refreshIcon);
  fireEvent.animationIteration(refreshIcon);
  await waitFor(() => expect(refetchButton).toBeEnabled());
  expect(refreshIcon).not.toHaveClass('shared-refresh-icon--spinning');
});

it('shows a refetch error while keeping the previous weather visible', async () => {
  const user = userEvent.setup();
  fetchMock
    .mockResolvedValueOnce(jsonResponse(bostonCandidates))
    .mockResolvedValueOnce(jsonResponse({ current: { temperature_2m: 12, weather_code: 1 } }))
    .mockResolvedValueOnce(new Response('', { status: 503 }));
  render(<SearchPage />);

  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Boston');
  await searchAndSelectBoston(user);
  await user.click(await screen.findByRole('button', { name: 'Add to saved locations' }));

  const savedSection = await findSavedLocationsSection();
  await user.click(
    within(savedSection).getByRole('button', {
      name: 'Refetch Boston, Massachusetts, United States',
    }),
  );

  expect(await within(savedSection).findByRole('alert')).toHaveTextContent(
    'Open-Meteo request failed with status 503.',
  );
  expect(within(savedSection).getByText('Temperature: 12 °C')).toBeInTheDocument();
});

it('aborts an in-flight refetch when the saved location is removed', async () => {
  const user = userEvent.setup();
  fetchMock
    .mockResolvedValueOnce(jsonResponse(bostonCandidates))
    .mockResolvedValueOnce(jsonResponse({ current: { temperature_2m: 12, weather_code: 1 } }))
    .mockImplementationOnce(
      (_input, init) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener(
            'abort',
            () => reject(new DOMException('Request aborted.', 'AbortError')),
            { once: true },
          );
        }),
    );
  render(<SearchPage />);

  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Boston');
  await searchAndSelectBoston(user);
  await user.click(await screen.findByRole('button', { name: 'Add to saved locations' }));

  const savedSection = await findSavedLocationsSection();
  await user.click(
    within(savedSection).getByRole('button', {
      name: 'Refetch Boston, Massachusetts, United States',
    }),
  );
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
  await user.click(
    within(savedSection).getByRole('button', {
      name: 'Remove Boston, Massachusetts, United States',
    }),
  );

  expect(fetchMock.mock.calls[2]?.[1]?.signal?.aborted).toBe(true);
  expect(within(savedSection).getByText('No saved locations yet.')).toBeInTheDocument();
});

it('restores saved locations and refreshed weather after a fresh app mount', async () => {
  const user = userEvent.setup();
  fetchMock
    .mockResolvedValueOnce(jsonResponse(bostonCandidates))
    .mockResolvedValueOnce(jsonResponse({ current: { temperature_2m: 12, weather_code: 1 } }))
    .mockResolvedValueOnce(jsonResponse({ current: { temperature_2m: 16, weather_code: 3 } }));
  const firstMount = render(<SearchPage />);

  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Boston');
  await searchAndSelectBoston(user);
  await user.click(await screen.findByRole('button', { name: 'Add to saved locations' }));

  const savedSection = await findSavedLocationsSection();
  await user.click(
    within(savedSection).getByRole('button', {
      name: 'Refetch Boston, Massachusetts, United States',
    }),
  );
  expect(await within(savedSection).findByText('Temperature: 16 °C')).toBeInTheDocument();

  firstMount.unmount();
  render(<SearchPage />);

  const restoredSection = await findSavedLocationsSection();
  expect(within(restoredSection).getByText('Temperature: 16 °C')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(3);
});

it('clears malformed storage and warns that saved locations could not be restored', async () => {
  window.localStorage.setItem('weather-dashboard:saved-locations', '{invalid json');
  render(<SearchPage />);

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Saved locations could not be read and were cleared.',
  );
  expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  await waitFor(() =>
    expect(window.localStorage.getItem('weather-dashboard:saved-locations')).toBe('[]'),
  );
});

it('keeps refetchable records, normalizes request state, and removes invalid records', async () => {
  window.localStorage.setItem(
    'weather-dashboard:saved-locations',
    JSON.stringify([
      {
        id: '42.36,-71.06',
        name: 'Boston, Massachusetts, United States',
        latitude: 42.36,
        longitude: -71.06,
        units: 'metric',
        weather: { temperature: 12, code: 1, fetchedAt: 1234 },
        status: 'loading',
        error: 'An old error',
      },
      { id: 'invalid', name: 'Invalid location', units: 'metric' },
    ]),
  );
  render(<SearchPage />);

  const savedSection = await findSavedLocationsSection();
  expect(await within(savedSection).findByRole('alert')).toHaveTextContent(
    'Some saved location data could not be restored and was removed.',
  );
  expect(within(savedSection).getByText('Temperature: 12 °C')).toBeInTheDocument();
  expect(
    within(savedSection).getByRole('button', {
      name: 'Refetch Boston, Massachusetts, United States',
    }),
  ).toBeEnabled();
  expect(within(savedSection).queryByText('An old error')).not.toBeInTheDocument();
  expect(within(savedSection).getAllByRole('listitem')).toHaveLength(1);
  await waitFor(() => {
    const storedLocations = window.localStorage.getItem('weather-dashboard:saved-locations');
    expect(storedLocations).toContain('"status":"success"');
    expect(storedLocations).not.toContain('"error"');
    expect(storedLocations).not.toContain('Invalid location');
  });
});
