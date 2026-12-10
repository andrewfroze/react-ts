import { SearchPage } from '@/pages';
import '@/shared';
import './App.css';

export function App() {
  return (
    <div className="app-shell">
      <h1>Weather Dashboard</h1>
      <SearchPage />
    </div>
  );
}
