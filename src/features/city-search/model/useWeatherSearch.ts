import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import {
  getCurrentWeather,
  searchLocations,
  type CurrentWeather,
  type GeocodingCandidate,
} from '@/shared/api/open-meteo';
import type { Units } from '@/entities/weather/model';

export type WeatherSearchStatus =
  | 'idle'
  | 'loading'
  | 'candidates'
  | 'weather-loading'
  | 'success'
  | 'empty'
  | 'error';

export interface WeatherSearchState {
  requestId: number;
  status: WeatherSearchStatus;
  candidates: GeocodingCandidate[];
  selectedCandidate: GeocodingCandidate | null;
  weather: CurrentWeather | null;
  error: string | null;
}

interface SubmittedSearch {
  requestId: number;
  cityName: string;
  units: Units;
}

interface LatestRequestId {
  current: number;
}

const initialState: WeatherSearchState = {
  requestId: 0,
  status: 'idle',
  candidates: [],
  selectedCandidate: null,
  weather: null,
  error: null,
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to load weather. Please try again.';
}

function updateLocationResults(
  setState: Dispatch<SetStateAction<WeatherSearchState>>,
  submittedSearch: SubmittedSearch,
  candidates: GeocodingCandidate[],
) {
  setState((current) => {
    if (current.requestId !== submittedSearch.requestId) {
      return current;
    }

    if (candidates.length === 0) {
      return { ...initialState, requestId: submittedSearch.requestId, status: 'empty' };
    }

    return {
      ...initialState,
      requestId: submittedSearch.requestId,
      status: 'candidates',
      candidates,
    };
  });
}

function updateLocationError(
  setState: Dispatch<SetStateAction<WeatherSearchState>>,
  submittedSearch: SubmittedSearch,
  error: unknown,
) {
  setState((current) =>
    current.requestId === submittedSearch.requestId
      ? {
          ...initialState,
          requestId: submittedSearch.requestId,
          status: 'error',
          error: getErrorMessage(error),
        }
      : current,
  );
}

function useLocationSearchEffect(
  submittedSearch: SubmittedSearch | null,
  setState: Dispatch<SetStateAction<WeatherSearchState>>,
  latestRequestId: LatestRequestId,
) {
  useEffect(() => {
    if (submittedSearch === null) {
      return;
    }

    const controller = new AbortController();
    void searchLocations(submittedSearch.cityName, controller.signal)
      .then((candidates) => {
        if (controller.signal.aborted || latestRequestId.current !== submittedSearch.requestId) {
          return;
        }

        updateLocationResults(setState, submittedSearch, candidates);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || latestRequestId.current !== submittedSearch.requestId) {
          return;
        }

        updateLocationError(setState, submittedSearch, error);
      });

    return () => controller.abort();
  }, [latestRequestId, setState, submittedSearch]);
}

function useWeatherRequestEffect(
  submittedSearch: SubmittedSearch | null,
  searchState: WeatherSearchState,
  setState: Dispatch<SetStateAction<WeatherSearchState>>,
  latestRequestId: LatestRequestId,
) {
  const { requestId, selectedCandidate } = searchState;
  useEffect(() => {
    if (
      submittedSearch === null ||
      selectedCandidate === null ||
      requestId !== submittedSearch.requestId
    ) {
      return;
    }

    const controller = new AbortController();
    void getCurrentWeather(selectedCandidate, submittedSearch.units, controller.signal)
      .then((weather) => {
        if (controller.signal.aborted || latestRequestId.current !== submittedSearch.requestId) {
          return;
        }

        setState((current) =>
          current.requestId === submittedSearch.requestId &&
          current.selectedCandidate?.id === selectedCandidate.id
            ? { ...current, status: 'success', weather, error: null }
            : current,
        );
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || latestRequestId.current !== submittedSearch.requestId) {
          return;
        }

        setState((current) =>
          current.requestId === submittedSearch.requestId &&
          current.selectedCandidate?.id === selectedCandidate.id
            ? { ...current, status: 'error', weather: null, error: getErrorMessage(error) }
            : current,
        );
      });

    return () => controller.abort();
  }, [latestRequestId, requestId, selectedCandidate, setState, submittedSearch]);
}

export function useWeatherSearch() {
  const [state, setState] = useState(initialState);
  const [submittedSearch, setSubmittedSearch] = useState<SubmittedSearch | null>(null);
  const latestRequestId = useRef(0);

  useLocationSearchEffect(submittedSearch, setState, latestRequestId);
  useWeatherRequestEffect(submittedSearch, state, setState, latestRequestId);

  function submitSearch(cityName: string, units: Units) {
    const requestId = latestRequestId.current + 1;
    latestRequestId.current = requestId;

    const normalizedCityName = cityName.trim();
    if (normalizedCityName.length === 0) {
      setSubmittedSearch(null);
      setState({
        ...initialState,
        requestId,
        status: 'error',
        error: 'Enter a city name to search.',
      });
      return;
    }

    setState({ ...initialState, requestId, status: 'loading' });
    setSubmittedSearch({ requestId, cityName: normalizedCityName, units });
  }

  function selectCandidate(candidate: GeocodingCandidate) {
    setState((current) => {
      if (
        current.requestId !== latestRequestId.current ||
        current.selectedCandidate?.id === candidate.id ||
        !current.candidates.some(({ id }) => id === candidate.id)
      ) {
        return current;
      }

      return {
        ...current,
        status: 'weather-loading',
        selectedCandidate: candidate,
        weather: null,
        error: null,
      };
    });
  }

  return { state, submitSearch, selectCandidate };
}
