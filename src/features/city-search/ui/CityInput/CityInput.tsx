import { useContext, useEffect } from 'react';
import { SearchContext } from '../../model/SearchContext';
import { Input } from '@/shared/ui';
import './CityInput.css';

export function CityInput() {
  const searchContext = useContext(SearchContext);
  if (searchContext === null) {
    throw new Error('CityInput must be rendered inside SearchContextProvider.');
  }

  const { cityInputRef, citySearch, setCitySearch } = searchContext;

  useEffect(() => {
    cityInputRef.current?.focus();
  }, [cityInputRef]);

  return (
    <label className="city-search-form__field" htmlFor="city-search">
      City
      <span className="city-input__wrapper">
        <Input
          ref={cityInputRef}
          className="city-input__control"
          id="city-search"
          name="city"
          type="search"
          placeholder="Search for a city"
          autoComplete="off"
          value={citySearch}
          onChange={(event) => setCitySearch(event.currentTarget.value)}
        />
      </span>
    </label>
  );
}
