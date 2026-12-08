import { createContext, useCallback, type Dispatch, type PropsWithChildren } from 'react';
import type { SavedLocation, SavedLocationWeather } from '@/entities/saved-location';
import type { CurrentWeather, GeocodingCandidate } from '@/shared/api/open-meteo';
import { useLocalStorage } from '@/shared/hooks';
import { fahrenheitToCelsius } from '@/shared/utils';
import { savedLocationsReducer, type SavedLocationsAction } from './savedLocationsReducer';
import { deserializeSavedLocations } from './savedLocationsStorage';

interface SavedLocationsContextValue {
  locations: SavedLocation[];
  persistenceWarning: string | null;
  saveLocation: (candidate: GeocodingCandidate, weather: CurrentWeather) => void;
  removeLocation: (id: string) => void;
  requestRefetch: (id: string) => void;
  completeRefetch: (id: string, weather: CurrentWeather) => void;
  failRefetch: (id: string, error: string) => void;
}

export const SavedLocationsContext = createContext<SavedLocationsContextValue | null>(null);

function toSavedWeather(weather: CurrentWeather): SavedLocationWeather {
  const tempC =
    weather.units === 'metric' ? weather.temperature : fahrenheitToCelsius(weather.temperature);

  return {
    tempC,
    code: weather.weatherCode,
    fetchedAt: Date.now(),
  };
}

function getLocationName(candidate: GeocodingCandidate): string {
  return [candidate.name, candidate.admin1, candidate.country].filter(Boolean).join(', ');
}

function useSavedLocationsActions(dispatch: Dispatch<SavedLocationsAction>) {
  const saveLocation = useCallback(
    (candidate: GeocodingCandidate, weather: CurrentWeather) => {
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
    },
    [dispatch],
  );

  const removeLocation = useCallback(
    (id: string) => {
      dispatch({ type: 'remove', id });
    },
    [dispatch],
  );

  const requestRefetch = useCallback(
    (id: string) => {
      dispatch({ type: 'refetch-requested', id });
    },
    [dispatch],
  );

  const completeRefetch = useCallback(
    (id: string, weather: CurrentWeather) => {
      dispatch({ type: 'refetch-succeeded', id, weather: toSavedWeather(weather) });
    },
    [dispatch],
  );

  const failRefetch = useCallback(
    (id: string, error: string) => {
      dispatch({ type: 'refetch-failed', id, error });
    },
    [dispatch],
  );

  return { saveLocation, removeLocation, requestRefetch, completeRefetch, failRefetch };
}

export function SavedLocationsProvider({ children }: PropsWithChildren) {
  const {
    state: locations,
    dispatch,
    warning: persistenceWarning,
  } = useLocalStorage(
    'weather-dashboard:saved-locations',
    savedLocationsReducer,
    [],
    deserializeSavedLocations,
  );
  const actions = useSavedLocationsActions(dispatch);

  return (
    <SavedLocationsContext.Provider
      value={{
        locations,
        persistenceWarning,
        ...actions,
      }}
    >
      {children}
    </SavedLocationsContext.Provider>
  );
}
