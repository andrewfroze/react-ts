import type { Units } from '@/entities/weather/model';
import { useContext } from 'react';
import { SearchContext } from '../../model/SearchContext';
import { Select } from '@/shared/ui';
import './UnitsSelector.css';

const unitsOptions: Units[] = ['metric', 'imperial'];

export function UnitsSelector() {
  const searchContext = useContext(SearchContext);
  if (searchContext === null) {
    throw new Error('UnitsSelector must be rendered inside SearchContextProvider.');
  }

  return (
    <label className="city-search-form__field" htmlFor="units">
      Units
      <Select
        className="units-selector__control"
        id="units"
        name="units"
        value={searchContext.units}
        onChange={(event) => {
          const nextUnits = unitsOptions.find((units) => units === event.currentTarget.value);
          if (nextUnits === undefined) {
            throw new Error(`Unsupported units: ${event.currentTarget.value}`);
          }
          searchContext.setUnits(nextUnits);
        }}
      >
        {unitsOptions.map((units) => (
          <option key={units} value={units}>
            {units === 'metric' ? 'Metric (°C)' : 'Imperial (°F)'}
          </option>
        ))}
      </Select>
    </label>
  );
}
