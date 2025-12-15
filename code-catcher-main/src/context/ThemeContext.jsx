import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load theme preference from chrome storage
    chrome.storage.local.get(['theme'], (result) => {
      const savedTheme = result.theme || 'light';
      setTheme(savedTheme);
      setIsLoading(false);
    });
  }, []);

  useEffect(() => {
    if (isLoading) return;

    // Apply theme class to html element
    const htmlElement = document.documentElement;
    
    if (theme === 'dark') {
      htmlElement.classList.add('dark');
      htmlElement.classList.remove('light');
    } else {
      htmlElement.classList.add('light');
      htmlElement.classList.remove('dark');
    }
    
    // Save theme preference
    chrome.storage.local.set({ theme });
    
    console.log('Theme changed to:', theme); // For debugging
  }, [theme, isLoading]);

  const toggleTheme = () => {
    setTheme(prev => {
      const newTheme = prev === 'light' ? 'dark' : 'light';
      console.log('Toggling theme to:', newTheme); // For debugging
      return newTheme;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}