import { SearchForm } from '@/features/city-search/ui';
import { SearchResults } from '../SearchResults';
import './WeatherSearchWidget.css';

export function WeatherSearchWidget() {
  return (
    <div className="weather-search-widget">
      <SearchForm />
      <SearchResults />
    </div>
  );
}
