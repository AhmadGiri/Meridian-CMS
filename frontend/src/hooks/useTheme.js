import { useCallback, useEffect, useRef } from 'react';
import useLocalStorage from './useLocalStorage';

export default function useTheme() {
  const [theme, setTheme] = useLocalStorage('theme', 'light');

  const firstRun = useRef(true);
  const timer = useRef(null);

  const toggleTheme = useCallback(() => {
    setTheme((current) => current === 'dark' ? 'light' : 'dark');
  }, [setTheme]);

  useEffect(() => {
    const root = document.documentElement;

    if (!firstRun.current) {
      root.classList.add('theme-transition');

      clearTimeout(timer.current);

      timer.current = setTimeout(() => {
        root.classList.remove('theme-transition');
      }, 200);
    }

    firstRun.current = false;

    root.classList.toggle('dark', theme === 'dark');

    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        'content',
        theme === 'dark' ? '#111B29' : '#F3F5F7'
      );

    return () => clearTimeout(timer.current);
  }, [theme]);

  return {
    theme,
    resolvedTheme: theme,
    setTheme,
    toggleTheme,
  };
}