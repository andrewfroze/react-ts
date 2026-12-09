import { SearchContextProvider } from '@/features/city-search/model';
import { SavedLocationsProvider } from '@/features/saved-locations';
import { SavedLocationsWidget, WeatherSearchWidget } from '@/widgets';
import { RenderErrorTrigger } from '@/shared/ui/RenderErrorTrigger';
import './SearchPage.css';

export function SearchPage() {
  return (
    <SearchContextProvider>
      <SavedLocationsProvider>
        <main className="search-page">
          <WeatherSearchWidget />

          <RenderErrorTrigger>
            <SavedLocationsWidget />
          </RenderErrorTrigger>
        </main>
      </SavedLocationsProvider>
    </SearchContextProvider>
  );
}
