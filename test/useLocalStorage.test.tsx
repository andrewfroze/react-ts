import { act, renderHook, waitFor } from '@testing-library/react';
import { useLocalStorage, type LocalStorageDeserializer } from '@/shared/hooks';

type CounterAction = { type: 'increment' };

const counterReducer = (state: number, _action: CounterAction): number => state + 1;

const deserializeCounter: LocalStorageDeserializer<number> = (serializedValue, initialValue) => {
  const value: unknown = JSON.parse(serializedValue);
  return typeof value === 'number' ? { value } : { value: initialValue };
};

const storageKey = 'test-counter';

beforeEach(() => {
  window.localStorage.clear();
});

it('restores its initial state from storage and persists reducer updates', async () => {
  window.localStorage.setItem(storageKey, '5');
  const { result } = renderHook(() =>
    useLocalStorage(storageKey, counterReducer, 0, deserializeCounter),
  );

  expect(result.current.state).toBe(5);
  act(() => result.current.dispatch({ type: 'increment' }));

  await waitFor(() => expect(window.localStorage.getItem(storageKey)).toBe('6'));
});

it('starts from the provided value when storage has no saved state', async () => {
  const { result } = renderHook(() =>
    useLocalStorage(storageKey, counterReducer, 0, deserializeCounter),
  );

  expect(result.current.state).toBe(0);
  await waitFor(() => expect(window.localStorage.getItem(storageKey)).toBe('0'));
});
