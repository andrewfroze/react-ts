import { useContext } from 'react';
import type { GeocodingCandidate } from '@/shared/api/open-meteo';
import { SearchContext, type WeatherSearchState } from '@/features/city-search/model';
import { Button, ContentSection, Spinner } from '@/shared/ui';
import './SearchResults.css';

function getCandidateLabel(candidate: GeocodingCandidate): string {
  return [candidate.name, candidate.admin1, candidate.country].filter(Boolean).join(', ');
}

function WeatherDetails({ state }: { state: WeatherSearchState }) {
  if (state.status === 'weather-loading') {
    return <Spinner label="Loading current weather..." />;
  }
  if (state.status === 'error') {
    return <p role="alert">{state.error}</p>;
  }
  if (state.status !== 'success' || state.weather === null) {
    return null;
  }

  return (
    <>
      <p>
        Temperature: {state.weather.temperature} {state.weather.units === 'metric' ? '°C' : '°F'}
      </p>
      <p>Weather code: {state.weather.weatherCode}</p>
    </>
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
      <Button
        className="weather-search-results__location"
        type="button"
        aria-expanded={isSelected}
        onClick={() => onSelect(candidate)}
      >
        {getCandidateLabel(candidate)}
      </Button>
      {isSelected && (
        <div className="weather-search-results__details">
          <WeatherDetails state={state} />
        </div>
      )}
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
