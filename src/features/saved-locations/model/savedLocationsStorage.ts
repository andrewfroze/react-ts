import type { SavedLocation, SavedLocationWeather } from '@/entities/saved-location';
import type { LocalStorageDeserializer } from '@/shared/hooks';

const invalidStorageWarning =
  'Saved locations could not be read and were cleared. Please add them again.';
const invalidLocationWarning = 'Some saved location data could not be restored and was removed.';

interface ParsedLocation {
  location: SavedLocation | null;
  hadInvalidWeather: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseWeather(value: unknown): SavedLocationWeather | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const { temperature, code, fetchedAt } = value;
  if (
    typeof temperature !== 'number' ||
    !Number.isFinite(temperature) ||
    typeof code !== 'number' ||
    !Number.isFinite(code) ||
    typeof fetchedAt !== 'number' ||
    !Number.isFinite(fetchedAt)
  ) {
    return undefined;
  }

  return { temperature, code, fetchedAt };
}

function parseLocation(value: unknown): ParsedLocation {
  if (!isRecord(value)) {
    return { location: null, hadInvalidWeather: false };
  }

  const { id, name, latitude, longitude, units } = value;
  if (
    typeof id !== 'string' ||
    id.length === 0 ||
    typeof name !== 'string' ||
    name.trim().length === 0 ||
    typeof latitude !== 'number' ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    typeof longitude !== 'number' ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180 ||
    (units !== 'metric' && units !== 'imperial')
  ) {
    return { location: null, hadInvalidWeather: false };
  }

  const weather = value.weather === undefined ? undefined : parseWeather(value.weather);
  const hadInvalidWeather = value.weather !== undefined && weather === undefined;

  return {
    location: {
      id,
      name,
      latitude,
      longitude,
      units,
      ...(weather === undefined ? {} : { weather }),
      status: weather === undefined ? 'idle' : 'success',
    },
    hadInvalidWeather,
  };
}

export const deserializeSavedLocations: LocalStorageDeserializer<SavedLocation[]> = (
  serializedValue,
  initialValue,
) => {
  let parsedValue: unknown;

  try {
    parsedValue = JSON.parse(serializedValue);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { value: initialValue, warning: invalidStorageWarning };
    }
    throw error;
  }

  if (!Array.isArray(parsedValue)) {
    return { value: initialValue, warning: invalidStorageWarning };
  }

  const locations: SavedLocation[] = [];
  let hasDiscardedData = false;

  for (const value of parsedValue) {
    const parsedLocation = parseLocation(value);
    if (parsedLocation.location === null) {
      hasDiscardedData = true;
      continue;
    }

    locations.push(parsedLocation.location);
    hasDiscardedData ||= parsedLocation.hadInvalidWeather;
  }

  return {
    value: locations,
    ...(hasDiscardedData ? { warning: invalidLocationWarning } : {}),
  };
};
