import { useCallback, useState } from 'react';
import { safeReadStorage, safeWriteStorage } from '../services/storageService.js';

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    const res = safeReadStorage(key, initialValue, 'local');
    return res.data;
  });

  const setValue = useCallback(
    (value) => {
      setStoredValue((prev) => {
        const nextValue = typeof value === 'function' ? value(prev) : value;
        safeWriteStorage(key, nextValue, 'local');
        return nextValue;
      });
    },
    [key]
  );

  return [storedValue, setValue];
}
