import { SearchContextProvider } from '@/features/city-search/model';
import { WeatherSearchWidget } from '@/widgets/weather-search';
import './SearchPage.css';

export function SearchPage() {
  return (
    <SearchContextProvider>
      <main className="search-page">
        <WeatherSearchWidget />
      </main>
    </SearchContextProvider>
  );
}
