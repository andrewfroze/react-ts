import { getWeatherTitle } from './weatherEmojiResolver';

export function WeatherIcon({ weatherCode }: { weatherCode: number }) {
  return <span aria-label="Weather type">{getWeatherTitle(weatherCode)}</span>;
}
