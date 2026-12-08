import {
  createContext,
  useState,
  type Dispatch,
  type PropsWithChildren,
  type SetStateAction,
} from 'react';
import type { Units } from '@/entities/weather/model';

interface SearchContextValue {
  citySearch: string;
  setCitySearch: Dispatch<SetStateAction<string>>;
  units: Units;
  setUnits: Dispatch<SetStateAction<Units>>;
}

export const SearchContext = createContext<SearchContextValue | null>(null);

export function SearchContextProvider({ children }: PropsWithChildren) {
  const [citySearch, setCitySearch] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  return (
    <SearchContext.Provider value={{ citySearch, setCitySearch, units, setUnits }}>
      {children}
    </SearchContext.Provider>
  );
}
