import { createContext, useContext, useState, useEffect } from 'react';
import { darkTheme, lightTheme } from '../styles/themes';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const [isDarkTheme, setIsDarkTheme] = useState(() => {
    // Retrieve the saved theme preference from local storage, or fallback to system preference
    const savedTheme = localStorage.getItem('isDarkTheme');
    return savedTheme !== null
      ? JSON.parse(savedTheme)
      : window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const theme = isDarkTheme ? darkTheme : lightTheme;

  useEffect(() => {
    // Save theme preference to local storage whenever it changes
    localStorage.setItem('isDarkTheme', JSON.stringify(isDarkTheme));
    
    // Update document class for global theme styling
    document.documentElement.classList.toggle('dark', isDarkTheme);
    document.documentElement.classList.toggle('light', !isDarkTheme);
  }, [isDarkTheme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => setIsDarkTheme(e.matches);

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Keyboard shortcut for theme switching
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Check for Ctrl/Cmd + Shift + L (Light theme)
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'l') {
        event.preventDefault();
        setIsDarkTheme(false);
        // Show toast notification
        if (window.showToast) {
          window.showToast('Switched to Light Theme', 'success');
        }
      }
      // Check for Ctrl/Cmd + Shift + D (Dark theme)
      else if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'd') {
        event.preventDefault();
        setIsDarkTheme(true);
        // Show toast notification
        if (window.showToast) {
          window.showToast('Switched to Dark Theme', 'success');
        }
      }
      // Check for simple L key (when not in input fields)
      else if (event.key.toLowerCase() === 'l' && !isInputFocused()) {
        event.preventDefault();
        setIsDarkTheme(false);
        if (window.showToast) {
          window.showToast('Light Theme Activated', 'info');
        }
      }
      // Check for simple D key (when not in input fields)
      else if (event.key.toLowerCase() === 'd' && !isInputFocused()) {
        event.preventDefault();
        setIsDarkTheme(true);
        if (window.showToast) {
          window.showToast('Dark Theme Activated', 'info');
        }
      }
    };

    // Helper function to check if user is typing in an input field
    const isInputFocused = () => {
      const activeElement = document.activeElement;
      return activeElement && (
        activeElement.tagName === 'INPUT' ||
        activeElement.tagName === 'TEXTAREA' ||
        activeElement.contentEditable === 'true' ||
        activeElement.isContentEditable
      );
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTheme = () => {
    setIsDarkTheme((prev) => !prev);
  };

  const setLightTheme = () => {
    setIsDarkTheme(false);
  };

  const setDarkTheme = () => {
    setIsDarkTheme(true);
  };

  const setAutoTheme = () => {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDarkTheme(prefersDark);
  };

  return (
    <ThemeContext.Provider value={{ 
      theme, 
      isDarkTheme, 
      toggleTheme,
      setLightTheme,
      setDarkTheme,
      setAutoTheme
    }}>
      {children}
    </ThemeContext.Provider>
  );
};
