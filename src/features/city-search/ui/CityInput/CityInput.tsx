import { useContext } from 'react';
import { SearchContext } from '../../model/SearchContext';
import { Input } from '@/shared/ui';
import './CityInput.css';

export function CityInput() {
  const searchContext = useContext(SearchContext);
  if (searchContext === null) {
    throw new Error('CityInput must be rendered inside SearchContextProvider.');
  }

  return (
    <label className="city-search-form__field" htmlFor="city-search">
      City
      <span className="city-input__wrapper">
        <Input
          className="city-input__control"
          id="city-search"
          name="city"
          type="search"
          placeholder="Search for a city"
          autoComplete="off"
          value={searchContext.citySearch}
          onChange={(event) => searchContext.setCitySearch(event.currentTarget.value)}
        />
      </span>
    </label>
  );
}
