import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchPage } from '@/pages/search-page';

const fetchMock = vi.fn<typeof fetch>();
const springfieldCandidates = {
  results: [
    {
      id: 1,
      name: 'Springfield',
      latitude: 39.8,
      longitude: -89.6,
      country: 'United States',
      admin1: 'Illinois',
    },
    {
      id: 3,
      name: 'Springfield',
      latitude: 37.2,
      longitude: -93.3,
      country: 'United States',
      admin1: 'Missouri',
    },
  ],
};

function jsonResponse(payload: object): Response {
  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json' },
  });
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('submits the selected units and loads weather after a city is chosen', async () => {
  const user = userEvent.setup();
  fetchMock
    .mockResolvedValueOnce(jsonResponse(springfieldCandidates))
    .mockResolvedValueOnce(jsonResponse({ current: { temperature_2m: 68, weather_code: 2 } }));
  render(<SearchPage />);

  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Springfield');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Units' }), 'imperial');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  const cityOption = await screen.findByRole('button', {
    name: 'Springfield, Illinois, United States',
  });
  expect(
    screen.getByRole('button', { name: 'Springfield, Missouri, United States' }),
  ).toBeInTheDocument();
  await user.selectOptions(screen.getByRole('combobox', { name: 'Units' }), 'metric');
  expect(fetchMock).toHaveBeenCalledTimes(1);

  await user.click(cityOption);

  expect(await screen.findByText('Temperature: 68 °F')).toBeInTheDocument();
  expect(cityOption).toHaveAttribute('aria-expanded', 'true');
  expect(String(fetchMock.mock.calls[1]?.[0])).toContain('latitude=39.8');
  expect(String(fetchMock.mock.calls[1]?.[0])).toContain('longitude=-89.6');
  expect(String(fetchMock.mock.calls[1]?.[0])).toContain('temperature_unit=fahrenheit');

  await user.click(cityOption);
  expect(screen.queryByText('Loading current weather...')).not.toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it('shows a message when geocoding returns no cities', async () => {
  const user = userEvent.setup();
  fetchMock.mockResolvedValueOnce(jsonResponse({}));
  render(<SearchPage />);

  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Unknownville');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(await screen.findByText('No matching cities found.')).toBeInTheDocument();
});

it('shows an error when the Open-Meteo request fails', async () => {
  const user = userEvent.setup();
  fetchMock.mockResolvedValueOnce(new Response('', { status: 503 }));
  render(<SearchPage />);

  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Springfield');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Open-Meteo request failed with status 503.',
  );
});

it('shows an error when the selected city weather request fails', async () => {
  const user = userEvent.setup();
  fetchMock
    .mockResolvedValueOnce(
      jsonResponse({
        results: [
          {
            id: 1,
            name: 'Springfield',
            latitude: 39.8,
            longitude: -89.6,
          },
        ],
      }),
    )
    .mockResolvedValueOnce(new Response('', { status: 503 }));
  render(<SearchPage />);

  await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Springfield');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(await screen.findByRole('button', { name: 'Springfield' }));

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Open-Meteo request failed with status 503.',
  );
});

it('keeps the active request while typing and aborts it on a later submit', async () => {
  const user = userEvent.setup();
  fetchMock
    .mockImplementationOnce(
      (_input, init) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('Request aborted.')), {
            once: true,
          });
        }),
    )
    .mockResolvedValueOnce(
      jsonResponse({
        results: [
          {
            id: 2,
            name: 'Boston',
            latitude: 42.36,
            longitude: -71.06,
            country: 'United States',
            admin1: 'Massachusetts',
          },
        ],
      }),
    );
  render(<SearchPage />);

  const cityInput = screen.getByRole('searchbox', { name: 'City' });
  const searchButton = screen.getByRole('button', { name: 'Search' });
  await user.type(cityInput, 'Springfield');
  await user.click(searchButton);
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  expect(screen.getByText('Searching for cities...')).toBeInTheDocument();

  await user.clear(cityInput);
  await user.type(cityInput, 'Boston');
  expect(fetchMock.mock.calls[0]?.[1]?.signal?.aborted).toBe(false);

  await user.click(searchButton);

  expect(
    await screen.findByRole('button', { name: 'Boston, Massachusetts, United States' }),
  ).toBeInTheDocument();
  expect(fetchMock.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  expect(screen.queryByRole('button', { name: 'Springfield' })).not.toBeInTheDocument();
});
