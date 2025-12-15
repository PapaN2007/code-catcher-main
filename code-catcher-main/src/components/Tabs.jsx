import React from 'react';

const Tabs = ({ activeTab, onTabChange }) => {
  const tabs = ['TOTP', 'Email'];

  const TabButton = ({ name }) => {
    const isActive = activeTab === name;
    
    return (
      <button
        onClick={() => onTabChange(name)}
        className="px-4 py-2 text-sm font-semibold transition-colors duration-150 border-b-2"
        style={{
          color: isActive ? '#3b82f6' : 'var(--text-tertiary)',
          borderColor: isActive ? '#3b82f6' : 'transparent'
        }}
        onMouseEnter={(e) => {
          if (!isActive) {
            e.currentTarget.style.color = 'var(--text-secondary)';
            e.currentTarget.style.borderColor = 'var(--border-secondary)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            e.currentTarget.style.color = 'var(--text-tertiary)';
            e.currentTarget.style.borderColor = 'transparent';
          }
        }}
      >
        {name}
      </button>
    );
  };

  return (
    <div 
      className="flex mb-4"
      style={{
        borderBottom: '1px solid var(--border-primary)'
      }}
    >
      {tabs.map(tab => (
        <TabButton key={tab} name={tab} />
      ))}
    </div>
  );
};

export default Tabs;