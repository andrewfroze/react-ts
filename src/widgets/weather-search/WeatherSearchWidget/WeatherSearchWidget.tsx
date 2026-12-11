import { SearchForm } from '@/features/city-search/ui';
import { SearchResults } from '../SearchResults';
import './WeatherSearchWidget.css';
import { RenderErrorTrigger } from '@/shared/ui/RenderErrorTrigger';

export function WeatherSearchWidget() {
  return (
    <div className="weather-search-widget">
      <RenderErrorTrigger>
        <SearchForm />
      </RenderErrorTrigger>
      <RenderErrorTrigger>
        <SearchResults />
      </RenderErrorTrigger>
    </div>
  );
}
