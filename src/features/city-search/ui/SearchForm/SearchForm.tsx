import { ContentSection } from '@/shared/ui';
import { CityInput } from '../CityInput';
import { SearchButton } from '../SearchButton';
import { UnitsSelector } from '../UnitsSelector';
import './SearchForm.css';

export function SearchForm() {
  return (
    <ContentSection title="Search">
      <form
        className="city-search-form"
        aria-label="Search for a city"
        onSubmit={(event) => event.preventDefault()}
      >
        <CityInput />
        <div className="city-search-form__controls">
          <UnitsSelector />
          <SearchButton />
        </div>
      </form>
    </ContentSection>
  );
}
