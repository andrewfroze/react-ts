import type { SavedLocation } from '@/entities/saved-location';
import { savedLocationsReducer } from '@/features/saved-locations';

const initialWeather = { temperature: 12, code: 2, fetchedAt: 1_700_000_000_000 };
const refreshedWeather = { temperature: 15, code: 3, fetchedAt: 1_700_000_100_000 };

function createLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: 'boston',
    name: 'Boston',
    latitude: 42.36,
    longitude: -71.06,
    units: 'metric',
    weather: initialWeather,
    status: 'success',
    ...overrides,
  };
}

describe('savedLocationsReducer', () => {
  it('updates a saved location with matching coordinates without changing its id', () => {
    const current = createLocation();
    const updated = createLocation({
      id: 'new-id',
      name: 'Boston, Massachusetts',
      units: 'imperial',
      weather: refreshedWeather,
    });

    expect(savedLocationsReducer([current], { type: 'add-or-update', location: updated })).toEqual([
      { ...updated, id: current.id },
    ]);
  });

  it('keeps same-named locations with different coordinates as separate entries', () => {
    const first = createLocation();
    const second = createLocation({
      id: 'other-boston',
      latitude: 41.0,
      longitude: -70.0,
    });

    expect(savedLocationsReducer([first], { type: 'add-or-update', location: second })).toEqual([
      first,
      second,
    ]);
  });
});

describe('savedLocationsReducer lifecycle', () => {
  it('removes only the requested saved location', () => {
    const first = createLocation();
    const second = createLocation({ id: 'other-location', latitude: 40 });

    expect(savedLocationsReducer([first, second], { type: 'remove', id: first.id })).toEqual([
      second,
    ]);
  });

  it('preserves the previous weather while refetching and replaces it on success', () => {
    const current = createLocation({ status: 'error', error: 'Previous request failed.' });
    const loading = savedLocationsReducer([current], {
      type: 'refetch-requested',
      id: current.id,
    });

    expect(loading[0]).toMatchObject({ status: 'loading', weather: initialWeather });
    expect(loading[0]?.error).toBeUndefined();
    expect(current).toMatchObject({ status: 'error', error: 'Previous request failed.' });

    expect(
      savedLocationsReducer(loading, {
        type: 'refetch-succeeded',
        id: current.id,
        weather: refreshedWeather,
      }),
    ).toEqual([{ ...current, status: 'success', weather: refreshedWeather, error: undefined }]);
  });

  it('keeps cached weather and reports an error when refetch fails', () => {
    const current = createLocation();

    expect(
      savedLocationsReducer([current], {
        type: 'refetch-failed',
        id: current.id,
        error: 'Unable to load weather.',
      }),
    ).toEqual([{ ...current, status: 'error', error: 'Unable to load weather.' }]);
  });
});
