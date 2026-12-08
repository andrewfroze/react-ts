import type { Units } from '@/entities/weather/model';

export interface GeocodingCandidate {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

export interface CurrentWeather {
  temperature: number;
  weatherCode: number;
  units: Units;
}

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

async function fetchJson(url: URL, signal: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    throw new Error('Could not connect to Open-Meteo. Check your connection and try again.', {
      cause: error,
    });
  }

  if (!response.ok) {
    throw new Error(`Open-Meteo request failed with status ${response.status}.`);
  }

  try {
    const data: unknown = await response.json();
    return data;
  } catch (error) {
    throw new Error('Open-Meteo returned an unreadable response.', { cause: error });
  }
}

function parseCandidate(value: unknown): GeocodingCandidate {
  if (
    !isRecord(value) ||
    !isFiniteNumber(value.id) ||
    typeof value.name !== 'string' ||
    !isFiniteNumber(value.latitude) ||
    !isFiniteNumber(value.longitude)
  ) {
    throw new Error('Open-Meteo returned an invalid location.');
  }

  return {
    id: value.id,
    name: value.name,
    latitude: value.latitude,
    longitude: value.longitude,
    ...(typeof value.country === 'string' ? { country: value.country } : {}),
    ...(typeof value.admin1 === 'string' ? { admin1: value.admin1 } : {}),
  };
}

export async function searchLocations(
  cityName: string,
  signal: AbortSignal,
): Promise<GeocodingCandidate[]> {
  const url = new URL(GEOCODING_URL);
  url.searchParams.set('name', cityName.trim());

  const data = await fetchJson(url, signal);
  if (!isRecord(data)) {
    throw new Error('Open-Meteo returned an invalid location response.');
  }

  if (!('results' in data)) {
    return [];
  }

  if (!Array.isArray(data.results)) {
    throw new TypeError('Open-Meteo returned an invalid location response.');
  }

  return data.results.map(parseCandidate);
}

export async function getCurrentWeather(
  location: Pick<GeocodingCandidate, 'latitude' | 'longitude'>,
  units: Units,
  signal: AbortSignal,
): Promise<CurrentWeather> {
  const url = new URL(FORECAST_URL);
  url.searchParams.set('latitude', String(location.latitude));
  url.searchParams.set('longitude', String(location.longitude));
  url.searchParams.set('current', 'temperature_2m,weather_code');
  url.searchParams.set('temperature_unit', units === 'metric' ? 'celsius' : 'fahrenheit');

  const data = await fetchJson(url, signal);
  if (!isRecord(data) || !isRecord(data.current)) {
    throw new Error('Open-Meteo returned an invalid weather response.');
  }

  const { temperature_2m: temperature, weather_code: weatherCode } = data.current;
  if (!isFiniteNumber(temperature) || !isFiniteNumber(weatherCode)) {
    throw new Error('Open-Meteo returned invalid current weather data.');
  }

  return { temperature, weatherCode, units };
}
