import { useEffect, useReducer, useState, type Dispatch, type Reducer } from 'react';

export interface DeserializedLocalStorageValue<Value> {
  value: Value;
  warning?: string;
}

export type LocalStorageDeserializer<Value> = (
  serializedValue: string,
  initialValue: Value,
) => DeserializedLocalStorageValue<Value>;

export interface UseLocalStorageResult<State, Action> {
  state: State;
  dispatch: Dispatch<Action>;
  warning: string | null;
}

export function useLocalStorage<State, Action>(
  key: string,
  reducer: Reducer<State, Action>,
  initialState: State,
  deserialize: LocalStorageDeserializer<State>,
): UseLocalStorageResult<State, Action> {
  const [restored] = useState(() => {
    const serializedValue = window.localStorage.getItem(key);
    if (serializedValue === null) {
      return { value: initialState, warning: null };
    }

    const result = deserialize(serializedValue, initialState);
    return { value: result.value, warning: result.warning ?? null };
  });
  const [state, dispatch] = useReducer(reducer, restored.value);

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);

  return { state, dispatch, warning: restored.warning };
}
