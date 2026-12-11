import { getCurrentWeather, searchLocations } from '@/shared/api/open-meteo';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('searchLocations', () => {
  it('searches and returns matching location candidates', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [
            {
              id: 1,
              name: 'Springfield',
              latitude: 39.8,
              longitude: -89.6,
              country: 'United States',
              admin1: 'Illinois',
            },
          ],
        }),
        { headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const signal = new AbortController().signal;
    const locations = await searchLocations(' Springfield ', signal);
    const request = fetchMock.mock.calls[0];

    expect(String(request?.[0])).toContain('name=Springfield');
    expect(request?.[1]?.signal).toBe(signal);
    expect(locations).toEqual([
      {
        id: 1,
        name: 'Springfield',
        latitude: 39.8,
        longitude: -89.6,
        country: 'United States',
        admin1: 'Illinois',
      },
    ]);
  });

  it('surfaces a readable error when Open-Meteo rejects a request', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 503 }));

    await expect(searchLocations('Springfield', new AbortController().signal)).rejects.toThrow(
      'Open-Meteo request failed with status 503.',
    );
  });
});

describe('getCurrentWeather', () => {
  it.each([
    ['metric', 'celsius'],
    ['imperial', 'fahrenheit'],
  ] as const)('requests current weather in %s units', async (units, temperatureUnit) => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ current: { temperature_2m: 68, weather_code: 2 } }), {
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    const signal = new AbortController().signal;
    const weather = await getCurrentWeather({ latitude: 40, longitude: -75 }, units, signal);
    const request = fetchMock.mock.calls[0];

    expect(String(request?.[0])).toContain(`temperature_unit=${temperatureUnit}`);
    expect(request?.[1]?.signal).toBe(signal);
    expect(weather).toEqual({ temperature: 68, weatherCode: 2, units });
  });
});
