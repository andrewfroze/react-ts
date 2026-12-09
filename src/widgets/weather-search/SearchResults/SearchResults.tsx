import { useContext } from 'react';
import type { GeocodingCandidate } from '@/shared/api/open-meteo';
import { SearchContext, type WeatherSearchState } from '@/features/city-search/model';
import { SavedLocationsContext } from '@/features/saved-locations';
import { Button, ContentSection, Spinner } from '@/shared/ui';
import './SearchResults.css';
import { RenderErrorTrigger } from '@/shared/ui/RenderErrorTrigger/RenderErrorTrigger';

function getCandidateLabel(candidate: GeocodingCandidate): string {
  return [candidate.name, candidate.admin1, candidate.country].filter(Boolean).join(', ');
}

function WeatherDetails({
  state,
  candidate,
}: {
  state: WeatherSearchState;
  candidate: GeocodingCandidate;
}) {
  const savedLocations = useContext(SavedLocationsContext);
  if (savedLocations === null) {
    throw new Error('WeatherDetails must be rendered inside SavedLocationsProvider.');
  }

  if (state.status === 'weather-loading') {
    return <Spinner label="Loading current weather..." />;
  }
  if (state.status === 'error') {
    return <p role="alert">{state.error}</p>;
  }
  const weather = state.weather;
  if (state.status !== 'success' || weather === null) {
    return null;
  }

  const isSaved = savedLocations.locations.some(
    (location) =>
      location.latitude === candidate.latitude && location.longitude === candidate.longitude,
  );
  const actionLabel = isSaved ? 'Update saved location' : 'Add to saved locations';

  return (
    <div className="weather-search-results__weather">
      <div className="weather-search-results__weather-details">
        <p>
          Temperature: {weather.temperature} {weather.units === 'metric' ? '°C' : '°F'}
        </p>
        <p>Weather code: {weather.weatherCode}</p>
      </div>
      <Button
        type="button"
        className="weather-search-results__save"
        aria-label={actionLabel}
        title={actionLabel}
        onClick={() => savedLocations.saveLocation(candidate, weather)}
      >
        <img src="https://img.icons8.com/ios/50/save-as.png" alt="" aria-hidden="true" />
      </Button>
    </div>
  );
}

function CandidateItem({
  candidate,
  state,
  onSelect,
}: {
  candidate: GeocodingCandidate;
  state: WeatherSearchState;
  onSelect: (candidate: GeocodingCandidate) => void;
}) {
  const isSelected = state.selectedCandidate?.id === candidate.id;

  return (
    <li className="weather-search-results__item">
      <RenderErrorTrigger>
        <Button
          className="weather-search-results__location"
          type="button"
          aria-expanded={isSelected}
          onClick={() => onSelect(candidate)}
        >
          {getCandidateLabel(candidate)}
        </Button>
        {isSelected && (
          <RenderErrorTrigger>
            <div className="weather-search-results__details">
              <WeatherDetails state={state} candidate={candidate} />
            </div>
          </RenderErrorTrigger>
        )}
      </RenderErrorTrigger>
    </li>
  );
}

function CandidateList({
  state,
  onSelect,
}: {
  state: WeatherSearchState;
  onSelect: (candidate: GeocodingCandidate) => void;
}) {
  return (
    <ul className="weather-search-results__list">
      {state.candidates.map((candidate) => (
        <CandidateItem key={candidate.id} candidate={candidate} state={state} onSelect={onSelect} />
      ))}
    </ul>
  );
}

function SearchResultContent({
  state,
  onSelect,
}: {
  state: WeatherSearchState;
  onSelect: (candidate: GeocodingCandidate) => void;
}) {
  return (
    <>
      {state.status === 'idle' && (
        <p className="weather-search-results__message">Weather results will appear here.</p>
      )}
      {state.status === 'loading' && <Spinner label="Searching for cities..." />}
      {state.status === 'empty' && (
        <output className="weather-search-results__message" aria-live="polite">
          No matching cities found.
        </output>
      )}
      {state.status === 'error' && state.selectedCandidate === null && (
        <p className="weather-search-results__message" role="alert">
          {state.error}
        </p>
      )}
      {state.candidates.length > 0 && <CandidateList state={state} onSelect={onSelect} />}
    </>
  );
}

export function SearchResults() {
  const searchContext = useContext(SearchContext);
  if (searchContext === null) {
    throw new Error('SearchResults must be rendered inside SearchContextProvider.');
  }

  return (
    <ContentSection title="Results">
      <SearchResultContent
        state={searchContext.weatherSearch}
        onSelect={searchContext.selectCandidate}
      />
    </ContentSection>
  );
}
