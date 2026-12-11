import { useContext, useEffect, useState } from 'react';
import type { SavedLocation } from '@/entities/saved-location';
import { SavedLocationsContext } from '@/features/saved-locations';
import { getCurrentWeather, type CurrentWeather } from '@/shared/api/open-meteo';
import { Button, RefreshIcon } from '@/shared/ui';
import './SavedLocationItem.css';
import { RenderErrorTrigger } from '@/shared/ui/RenderErrorTrigger/RenderErrorTrigger';
import { WeatherCanvas } from '@/shared/ui/weather/WeatherCanvas/WeatherCanvas';
import { WeatherIcon } from '@/shared/ui/weather/WeatherIcon/WeatherIcon';
import { TEMPERATURE_EMOJI } from '@/shared/ui/weather/WeatherIcon/weatherEmojiResolver';
import { formatDate } from '@/shared/utils/time';

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to load weather. Please try again.';
}

function formatTemperature(location: SavedLocation): string | null {
  if (location.weather === undefined) {
    return null;
  }

  return `${location.weather.temperature} ${location.units === 'metric' ? '°C' : '°F'}`;
}

function fetchLocationWeather(
  location: SavedLocation,
  signal: AbortSignal,
  onSuccess: (id: string, weather: CurrentWeather) => void,
  onError: (id: string, error: string) => void,
) {
  void getCurrentWeather(location, location.units, signal)
    .then((weather) => {
      if (!signal.aborted) {
        onSuccess(location.id, weather);
      }
    })
    .catch((error: unknown) => {
      if (!signal.aborted) {
        onError(location.id, getErrorMessage(error));
      }
    });
}

function SavedLocationDetails({ location }: { location: SavedLocation }) {
  const temperature = formatTemperature(location);
  const fetchedAt = location.weather?.fetchedAt;

  return (
    <div className="saved-location-item__details">
      <h3>{location.name}</h3>
      {temperature !== null && (
        <p>
          {' '}
          {TEMPERATURE_EMOJI} {temperature}
        </p>
      )}
      {location.weather && <WeatherIcon weatherCode={location.weather.code} />}
      {fetchedAt && (
        <p>
          <time dateTime={formatDate(new Date(fetchedAt))}>{formatDate(new Date(fetchedAt))}</time>
        </p>
      )}
      {location.status === 'error' && location.error !== undefined && (
        <p className="saved-location-item__error" role="alert">
          {location.error}
        </p>
      )}
    </div>
  );
}

function SavedLocationActions({
  location,
  isLoading,
  isAnimating,
  onRemove,
  onRefetch,
  onAnimationIteration,
}: {
  location: SavedLocation;
  isLoading: boolean;
  isAnimating: boolean;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onAnimationIteration: () => void;
}) {
  return (
    <div className="saved-location-item__actions">
      <Button
        type="button"
        aria-label={isLoading ? `Refreshing ${location.name}` : `Refetch ${location.name}`}
        title={`Refetch ${location.name}`}
        disabled={isLoading || isAnimating}
        onClick={() => onRefetch(location.id)}
      >
        <RefreshIcon spinning={isAnimating} onRotationComplete={onAnimationIteration} />
      </Button>
      <Button
        type="button"
        aria-label={`Remove ${location.name}`}
        onClick={() => onRemove(location.id)}
      >
        ✖
      </Button>
    </div>
  );
}

export function SavedLocationItem({ location }: { location: SavedLocation }) {
  const [isAnimating, setIsAnimating] = useState(false);
  const savedLocations = useContext(SavedLocationsContext);
  if (savedLocations === null) {
    throw new Error('SavedLocationItem must be rendered inside SavedLocationsProvider.');
  }
  const { completeRefetch, failRefetch, removeLocation, requestRefetch } = savedLocations;
  useEffect(() => {
    if (location.status !== 'loading') {
      return;
    }
    const controller = new AbortController();
    fetchLocationWeather(location, controller.signal, completeRefetch, failRefetch);
    return () => controller.abort();
  }, [completeRefetch, failRefetch, location]);

  function startRefetch(id: string) {
    setIsAnimating(true);
    requestRefetch(id);
  }

  function finishAnimation() {
    if (location.status !== 'loading') {
      setIsAnimating(false);
    }
  }

  return (
    <li className="weather-item-container">
      <div className="saved-location-item__canvas-container">
        {location.weather && <WeatherCanvas weatherCode={location.weather.code} />}
        <RenderErrorTrigger>
          <div className="saved-location-item">
            <SavedLocationDetails location={location} />
            <SavedLocationActions
              location={location}
              isLoading={location.status === 'loading'}
              isAnimating={isAnimating}
              onRemove={removeLocation}
              onRefetch={startRefetch}
              onAnimationIteration={finishAnimation}
            />
          </div>
        </RenderErrorTrigger>
      </div>
    </li>
  );
}
