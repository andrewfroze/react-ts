import { useContext } from 'react';
import { ContentSection } from '@/shared/ui';
import { SearchContext } from '../../model/SearchContext';
import { CityInput } from '../CityInput';
import { SearchButton } from '../SearchButton';
import { UnitsSelector } from '../UnitsSelector';
import './SearchForm.css';

export function SearchForm() {
  const searchContext = useContext(SearchContext);
  if (searchContext === null) {
    throw new Error('SearchForm must be rendered inside SearchContextProvider.');
  }

  return (
    <ContentSection title="Search">
      <form
        className="city-search-form"
        aria-label="Search for a city"
        onSubmit={(event) => {
          event.preventDefault();
          searchContext.submitSearch();
          searchContext.setCitySearch('');
          if (searchContext.cityInputRef.current) {
            searchContext.cityInputRef.current.focus();
          }
        }}
      >
        <CityInput />
        <div className="city-search-form__controls">
          <UnitsSelector />
          <SearchButton disabled={searchContext.citySearch.trim().length === 0} />
        </div>
      </form>
    </ContentSection>
  );
}
