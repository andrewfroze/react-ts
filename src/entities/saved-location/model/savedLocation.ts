import type { Units } from '@/entities/weather/model';

export type SavedLocationStatus = 'idle' | 'loading' | 'success' | 'error';

export interface SavedLocationWeather {
  temperature: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: SavedLocationWeather;
  status: SavedLocationStatus;
  error?: string;
}
