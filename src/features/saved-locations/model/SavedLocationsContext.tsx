import { createContext, useCallback, useReducer, type PropsWithChildren } from 'react';
import type { SavedLocation, SavedLocationWeather } from '@/entities/saved-location';
import type { CurrentWeather, GeocodingCandidate } from '@/shared/api/open-meteo';
import { savedLocationsReducer } from './savedLocationsReducer';

interface SavedLocationsContextValue {
  locations: SavedLocation[];
  saveLocation: (candidate: GeocodingCandidate, weather: CurrentWeather) => void;
  removeLocation: (id: string) => void;
  requestRefetch: (id: string) => void;
  completeRefetch: (id: string, weather: CurrentWeather) => void;
  failRefetch: (id: string, error: string) => void;
}

export const SavedLocationsContext = createContext<SavedLocationsContextValue | null>(null);

function toSavedWeather(weather: CurrentWeather): SavedLocationWeather {
  const tempC =
    weather.units === 'metric' ? weather.temperature : ((weather.temperature - 32) * 5) / 9;

  return {
    tempC,
    code: weather.weatherCode,
    fetchedAt: Date.now(),
  };
}

function getLocationName(candidate: GeocodingCandidate): string {
  return [candidate.name, candidate.admin1, candidate.country].filter(Boolean).join(', ');
}

export function SavedLocationsProvider({ children }: PropsWithChildren) {
  const [locations, dispatch] = useReducer(savedLocationsReducer, []);

  const saveLocation = useCallback((candidate: GeocodingCandidate, weather: CurrentWeather) => {
    dispatch({
      type: 'add-or-update',
      location: {
        id: `${candidate.latitude},${candidate.longitude}`,
        name: getLocationName(candidate),
        latitude: candidate.latitude,
        longitude: candidate.longitude,
        units: weather.units,
        weather: toSavedWeather(weather),
        status: 'success',
      },
    });
  }, []);

  const removeLocation = useCallback((id: string) => {
    dispatch({ type: 'remove', id });
  }, []);

  const requestRefetch = useCallback((id: string) => {
    dispatch({ type: 'refetch-requested', id });
  }, []);

  const completeRefetch = useCallback((id: string, weather: CurrentWeather) => {
    dispatch({ type: 'refetch-succeeded', id, weather: toSavedWeather(weather) });
  }, []);

  const failRefetch = useCallback((id: string, error: string) => {
    dispatch({ type: 'refetch-failed', id, error });
  }, []);

  return (
    <SavedLocationsContext.Provider
      value={{
        locations,
        saveLocation,
        removeLocation,
        requestRefetch,
        completeRefetch,
        failRefetch,
      }}
    >
      {children}
    </SavedLocationsContext.Provider>
  );
}
