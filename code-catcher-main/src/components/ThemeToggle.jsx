import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../Context/ThemeContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg transition-colors duration-200"
      style={{
        backgroundColor: theme === 'light' ? '#f3f4f6' : '#374151'
      }}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? (
        <Moon size={20} style={{ color: 'var(--icon-color)' }} />
      ) : (
        <Sun size={20} style={{ color: '#fbbf24' }} />
      )}
    </button>
  );
};

export default ThemeToggle;