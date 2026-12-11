import type { SavedLocation, SavedLocationWeather } from '@/entities/saved-location';

export type SavedLocationsAction =
  | { type: 'add-or-update'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'refetch-requested'; id: string }
  | { type: 'refetch-succeeded'; id: string; weather: SavedLocationWeather }
  | { type: 'refetch-failed'; id: string; error: string };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add-or-update': {
      const existingLocation = state.find(
        ({ latitude, longitude }) =>
          latitude === action.location.latitude && longitude === action.location.longitude,
      );

      if (existingLocation === undefined) {
        return [...state, action.location];
      }

      return state.map((location) =>
        location.id === existingLocation.id
          ? { ...action.location, id: existingLocation.id }
          : location,
      );
    }
    case 'remove':
      return state.filter((location) => location.id !== action.id);
    case 'refetch-requested':
      return state.map((location) =>
        location.id === action.id ? { ...location, status: 'loading', error: undefined } : location,
      );
    case 'refetch-succeeded':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'success', weather: action.weather, error: undefined }
          : location,
      );
    case 'refetch-failed':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'error', error: action.error }
          : location,
      );
  }
}
