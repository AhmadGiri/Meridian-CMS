import { useEffect, useState } from 'react';

export default function useLocalStorage(key, initialValue) {
  const storageKey = `cms:${key}`;

  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw !== null) return JSON.parse(raw);
    } catch {
      // abaikan data rusak, pakai nilai awal
    }
    return typeof initialValue === 'function' ? initialValue() : initialValue;
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // storage penuh / diblokir
    }
  }, [storageKey, value]);

  return [value, setValue];
}
