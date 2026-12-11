import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from '@/shared/ui/Input';
import { Select } from '@/shared/ui/Select';

function ControlledInput() {
  const [value, setValue] = useState('');

  return (
    <>
      <label htmlFor="test-city">City</label>
      <Input
        id="test-city"
        type="search"
        value={value}
        onChange={(event) => setValue(event.currentTarget.value)}
      />
    </>
  );
}

function ControlledSelect() {
  const [units, setUnits] = useState<'metric' | 'imperial'>('metric');

  return (
    <>
      <label htmlFor="test-units">Units</label>
      <Select
        id="test-units"
        value={units}
        onChange={(event) => {
          const value = event.currentTarget.value;
          if (value === 'metric' || value === 'imperial') {
            setUnits(value);
          }
        }}
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </Select>
    </>
  );
}

it('updates the visible value of a controlled Input when the user types', async () => {
  const user = userEvent.setup();
  render(<ControlledInput />);

  const input = screen.getByRole('searchbox', { name: 'City' });
  expect(input).toHaveValue('');

  await user.type(input, 'Oslo');

  expect(input).toHaveValue('Oslo');
});

it('updates the selected value of a controlled Select when the user chooses an option', async () => {
  const user = userEvent.setup();
  render(<ControlledSelect />);

  const select = screen.getByRole('combobox', { name: 'Units' });
  expect(select).toHaveValue('metric');

  await user.selectOptions(select, 'imperial');

  expect(select).toHaveValue('imperial');
});
