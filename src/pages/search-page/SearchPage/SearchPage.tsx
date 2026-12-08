import { SearchContextProvider } from '@/features/city-search/model';
import { SavedLocationsProvider } from '@/features/saved-locations';
import { SavedLocationsWidget, WeatherSearchWidget } from '@/widgets';
import './SearchPage.css';

export function SearchPage() {
  return (
    <SearchContextProvider>
      <SavedLocationsProvider>
        <main className="search-page">
          <WeatherSearchWidget />
          <SavedLocationsWidget />
        </main>
      </SavedLocationsProvider>
    </SearchContextProvider>
  );
}
