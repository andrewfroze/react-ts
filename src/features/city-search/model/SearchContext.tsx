import {
  createContext,
  useState,
  type Dispatch,
  type PropsWithChildren,
  type SetStateAction,
} from 'react';
import type { Units } from '@/entities/weather/model';
import type { GeocodingCandidate } from '@/shared/api/open-meteo';
import { useWeatherSearch, type WeatherSearchState } from './useWeatherSearch';

interface SearchContextValue {
  citySearch: string;
  setCitySearch: Dispatch<SetStateAction<string>>;
  units: Units;
  setUnits: Dispatch<SetStateAction<Units>>;
  weatherSearch: WeatherSearchState;
  submitSearch: () => void;
  selectCandidate: (candidate: GeocodingCandidate) => void;
}

export const SearchContext = createContext<SearchContextValue | null>(null);

export function SearchContextProvider({ children }: PropsWithChildren) {
  const [citySearch, setCitySearch] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const weatherSearch = useWeatherSearch();

  return (
    <SearchContext.Provider
      value={{
        citySearch,
        setCitySearch,
        units,
        setUnits,
        weatherSearch: weatherSearch.state,
        submitSearch: () => weatherSearch.submitSearch(citySearch, units),
        selectCandidate: weatherSearch.selectCandidate,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}
